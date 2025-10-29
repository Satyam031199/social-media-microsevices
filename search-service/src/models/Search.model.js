import mongoose from 'mongoose';

const searchSchema = new mongoose.Schema({
    postId: {
        type: String,
        required: true,
    },
    userId: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    }
},{
    timestamps: true
});

searchSchema.index({ userId: 1 });
searchSchema.index({content: 'text'});
searchSchema.index({createdAt: -1});

const Search = mongoose.model('Search', searchSchema);

export default Search;