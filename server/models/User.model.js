const mongoose = require('mongoose')
const Schema = mongoose.Schema

// todos.listId, lists and completionLog were added in version 2. Documents
// written before that simply do not have them.
const userSchema = new Schema({
  firstname: {
    type: String,
    required: true
  },
  lastname: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  todos: [{
    task: {
      type: String,
      required: true,
      trim: true
    },
    isCompleted: Boolean,
    listId: { type: String, default: null }
  }],
  lists: [{
    name: { type: String, required: true, trim: true }
  }],
  completionLog: [{
    _id: false,
    todoId: String,
    listId: { type: String, default: null },
    completedAt: Date
  }]
})

module.exports = mongoose.model('User', userSchema)
