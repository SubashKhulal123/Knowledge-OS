// const mongoose = require('mongoose');

// const itemSchema = new mongoose.Schema({
//     title: {
//         type: String,
//         required: [true, 'Please add a title'],
//         trim: true,
//         maxlength: [500, 'Title cannot be more than 500 characters']  // Increased from 200
//     },
//     content: {
//         type: String,
//         required: [true, 'Please add content'],
//         maxlength: [100000, 'Content cannot exceed 100000 characters']  // Increased from 10000 to 100000
//     },
//     url: {
//         type: String,
//         trim: true
//     },
//     source: {
//         type: String,
//         enum: ['manual', 'pocket', 'twitter', 'youtube', 'pdf', 'extension'],
//         default: 'manual'
//     },
//     tags: [{
//         type: String,
//         trim: true
//     }],
//     summary: {
//         type: String,
//         maxlength: [5000, 'Summary cannot exceed 5000 characters']  // Increased from 500
//     },
//     user: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'User',
//         required: true
//     },
//     favorite: {
//         type: Boolean,
//         default: false
//     },
//     archived: {
//         type: Boolean,
//         default: false
//     },
//     readLater: {
//         type: Boolean,
//         default: false
//     },
    
//     embedding: {
//         type: [Number],
//         required: false,
//         index: false 
//     },
//     metadata: {
//         wordCount: Number,
//         estimatedReadTime: Number
//     },
//     createdAt: {
//         type: Date,
//         default: Date.now
//     },
//     updatedAt: {
//         type: Date,
//         default: Date.now
//     }
// });

// // Index for better search performance
// itemSchema.index({ user: 1, createdAt: -1 });
// itemSchema.index({ user: 1, tags: 1 });
// itemSchema.index({ title: 'text', content: 'text' });

// module.exports = mongoose.model('Item', itemSchema);

const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
    data: {
        type: String,
        required: true
    },
    name: {
        type: String,
        default: 'image'
    },
    size: {
        type: Number,
        default: 0
    },
    type: {
        type: String,
        default: 'image/png'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const itemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a title'],
        trim: true,
        maxlength: [500, 'Title cannot be more than 500 characters']
    },
    content: {
        type: String,
        required: [true, 'Please add content'],
        maxlength: [100000, 'Content cannot exceed 100000 characters']
    },
    url: {
        type: String,
        trim: true
    },
    source: {
        type: String,
        enum: ['manual', 'pocket', 'twitter', 'youtube', 'pdf', 'extension'],
        default: 'manual'
    },
    tags: [{
        type: String,
        trim: true
    }],
    summary: {
        type: String,
        maxlength: [5000, 'Summary cannot exceed 5000 characters']
    },
    images: [imageSchema],
    hasImages: {
        type: Boolean,
        default: false
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    favorite: {
        type: Boolean,
        default: false
    },
    archived: {
        type: Boolean,
        default: false
    },
    readLater: {
        type: Boolean,
        default: false
    },
    embedding: {
        type: [Number],
        required: false,
        index: false
    },
    metadata: {
        wordCount: Number,
        estimatedReadTime: Number
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    deletedAt: {
    type: Date,
    default: null,
    index: true
}
});

itemSchema.index({ user: 1, createdAt: -1 });
itemSchema.index({ user: 1, tags: 1 });
itemSchema.index({ title: 'text', content: 'text' });
itemSchema.index({ hasImages: 1 });

module.exports = mongoose.model('Item', itemSchema);