/**
 * src/domain/models/Message.js
 *
 * A single turn in a Conversation — either from the user or the assistant.
 *
 * Token counts are persisted so a usage/cost dashboard can be built later
 * without re-querying the OpenAI API.
 *
 * Indexing strategy:
 *   • { conversationId, createdAt } compound index — the primary read pattern
 *     is "all messages for conversation X, sorted oldest first".
 */

'use strict';

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: [true, 'conversationId is required'],
    },

    // Mirrors OpenAI message roles.
    role: {
      type: String,
      enum: {
        values: ['user', 'assistant'],
        message: 'role must be "user" or "assistant"',
      },
      required: [true, 'role is required'],
    },

    content: {
      type: String,
      required: [true, 'content is required'],
      trim: true,
    },

    // Token usage reported by OpenAI — 0 for user messages.
    promptTokens: {
      type: Number,
      default: 0,
      min: 0,
    },

    completionTokens: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Primary read index: fetch all messages in a conversation in chronological order
messageSchema.index({ conversationId: 1, createdAt: 1 });

module.exports = mongoose.model('Message', messageSchema);
