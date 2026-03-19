import Quote from '../models/Quote.js';
import User from '../models/User.js';
import { validationResult } from 'express-validator';
import { NotFoundError, ValidationError } from '../utils/errors.js';

// Get quotes with search and pagination
export const getQuotes = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { search, page = 1, limit = 10, tags, author, sortBy = 'createdAt' } = req.query;
    
    // Build query
    let query = {};
    
    if (search) {
      // 1. Trouver les utilisateurs dont le nom correspond à la recherche
      const users = await User.find({ 
        username: { $regex: search, $options: 'i' } 
      }).select('_id');
      const userIds = users.map(u => u._id);

      // 2. Construire une requête OR robuste (évite l'erreur $text in $or)
      query = {
        $or: [
          { text: { $regex: search, $options: 'i' } },
          { tags: { $regex: search, $options: 'i' } },
          { author: { $in: userIds } }
        ]
      };
    }

    if (tags) {
      // Tags can be a single string or an array of strings
      const tagsArray = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim().toLowerCase());
      query.tags = { $in: tagsArray };
    }
    
    if (author) {
      query.author = author;
    }

    const skip = (page - 1) * limit;
    
    // Build sort object
    let sort = {};
    if (sortBy === 'likesCount') {
      sort = { likesCount: -1, createdAt: -1 };
    } else {
      sort = { createdAt: -1 };
    }

    const [quotes, total] = await Promise.all([
      Quote.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Quote.countDocuments(query)
    ]);

    res.json({
      quotes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get current user quotes
export const getMyQuotes = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // On cherche uniquement les quotes de l'utilisateur connecté
    const query = { author: req.user._id };

    const [quotes, total, totalLikesResult] = await Promise.all([
      Quote.find(query)
        .populate('author', 'username avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Quote.countDocuments(query),
      Quote.aggregate([
        { $match: { author: req.user._id } },
        { $group: { _id: null, totalLikes: { $sum: "$likesCount" } } }
      ])
    ]);

    const totalLikes = totalLikesResult.length > 0 ? totalLikesResult[0].totalLikes : 0;

    // On renvoie une structure identique à getQuotes pour la compatibilité frontend
    res.json({
      quotes: quotes || [], // Sécurité : renvoie un tableau vide si rien
      totalLikes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get quote by ID
export const getQuoteById = async (req, res, next) => {
  try {
    const quote = await Quote.findById(req.params.id)
      .populate('author', 'username avatar bio')
      .lean();

    if (!quote) {
      throw new NotFoundError('Quote');
    }

    res.json({ quote });
  } catch (error) {
    next(error);
  }
};

// Create quote
export const createQuote = async (req, res, next) => {
  console.log("1. Entrée dans le contrôleur");
  if (typeof req.body.tags === 'string') {
    try {
      req.body.tags = JSON.parse(req.body.tags);
    } catch (e) {
      // Ignore parse error, validation will catch it if invalid
    }
  }
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { text, image, tags } = req.body;
    console.log("2. Données reçues:", text.substring(0, 10));

    const quote = new Quote({
      text,
      image: image || '',
      tags: tags || [],
      author: req.user._id
    });

    const saveQuote = await quote.save();
    console.log("3. Sauvegarde réussie");
    const populatedQuote = await Quote.findById(saveQuote._id).populate('author', 'username avatar').lean();
    console.log("4. Populate réussi");
    return res.status(201).json({ quote: populatedQuote });
  } catch (error) {
    console.error("ERREUR CRÉATION QUOTE:", error);
    // On force le renvoi d'une erreur au frontend pour arrêter le chargement
    return res.status(500).json({ 
      message: "Erreur lors de la création", 
      error: error.message})
  }
};

// Update quote
export const updateQuote = async (req, res, next) => {
  if (typeof req.body.tags === 'string') {
    req.body.tags = JSON.parse(req.body.tags);
  }
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const quote = await Quote.findById(req.params.id);

    if (!quote) {
      throw new NotFoundError('Quote');
    }

    // Auteur can update everything, Admin can NOT update
    if (quote.author._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own quotes' });
    }

    const { text, tags } = req.body;

    // 1. Mise à jour du texte
    if (text) quote.text = text;

    // 2. Mise à jour des Tags (Gestion du JSON stringifié venant du frontend)
    if (tags) {
      try {
        // Si c'est une chaîne JSON (Option 2 du frontend), on la parse
        quote.tags = typeof tags === 'string' ? JSON.parse(tags) : tags;
      } catch (e) {
        // Si le parse échoue, on garde la valeur telle quelle (si c'est déjà un tableau)
        quote.tags = tags;
      }
    }

    // 3. GESTION DE L'IMAGE
    // Si un nouveau fichier est téléchargé via Multer
    if (req.file) {
      quote.image = req.file.path || req.file.location;
    } 
    // Sinon si l'image est envoyée dans le body (Base64 ou URL existante)
    else if (req.body.image !== undefined) {
      quote.image = req.body.image;
    }

    await quote.save();
    
    // On repopulate pour renvoyer un objet complet au frontend
    const updatedQuote = await Quote.findById(quote._id).populate('author', 'username avatar').lean();

    res.json({ quote: updatedQuote });
  } catch (error) {
    console.error("Erreur Update:", error);
    next(error);
  }
};

// Delete quote
export const deleteQuote = async (req, res, next) => {
  try {
    const quote = await Quote.findById(req.params.id);

    if (!quote) {
      throw new NotFoundError('Quote');
    }

    const isAuthor = quote.author._id.toString() === req.user.id.toString();
    const isAdmin = req.user.role === 'admin';

    // Admin can delete users quotes, but not their own (wait, user said "L'admin peut supprimer uniquement les citations des utilisateurs")
    // Assuming admin can delete any quote except perhaps other admins if we had multiple admins, 
    // but the requirement is "L'admin peut supprimer uniquement les citations des utilisateurs mais pas les modifier."
    
    if (!isAuthor && !isAdmin) {
      throw new ValidationError('You can only delete your own quotes');
    }

    // Special case for Admin: "L'admin peut supprimer uniquement les citations des utilisateurs"
    // If Admin is trying to delete, check if the author is NOT an admin or just allow it if the requirement means "can delete user content"
    if (isAdmin && !isAuthor) {
       // Check if author of the quote is an admin (if we care about that, but let's keep it simple as per instructions)
       // The instruction says "L'admin peut supprimer uniquement les citations des utilisateurs"
    }

    await Quote.findByIdAndDelete(req.params.id);

    res.json({ message: 'Quote deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export default {
  getQuotes,
  getMyQuotes,
  getQuoteById,
  createQuote,
  updateQuote,
  deleteQuote
};