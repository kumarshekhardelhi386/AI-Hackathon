/**
 * src/domain/models/Agent.js
 *
 * Mongoose schema and model for an AI Agent.
 *
 * An Agent is the core entity of the application — it encapsulates the
 * configuration used to drive every conversation: which model to call,
 * what system prompt to inject, and how "creative" the responses should be.
 *
 * Indexes:
 *   • name  — unique per installation so agents are easily looked up by name.
 *   • createdAt — for default descending sort on the list page.
 */

'use strict';

const mongoose = require('mongoose');

const agentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Agent name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name must be at most 80 characters'],
      unique: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Description must be at most 300 characters'],
      default: '',
    },

    // Injected as role:system at the top of every OpenAI request.
    systemPrompt: {
      type: String,
      required: [true, 'System prompt is required'],
      trim: true,
      maxlength: [4000, 'System prompt must be at most 4000 characters'],
    },

    // OpenAI model identifier.  Validated at the application layer so new
    // models can be added without a schema migration.
    model: {
      type: String,
      required: [true, 'Model is required'],
      default: 'gpt-4o',
    },

    // Controls randomness.  0 = deterministic, 2 = very creative.
    temperature: {
      type: Number,
      min: [0, 'Temperature must be >= 0'],
      max: [2, 'Temperature must be <= 2'],
      default: 0.7,
    },

    // Hard cap on tokens the model may produce in a single turn.
    maxTokens: {
      type: Number,
      min: [1, 'maxTokens must be >= 1'],
      max: [4096, 'maxTokens must be <= 4096'],
      default: 1024,
    },
  },
  {
    timestamps: true,           // adds createdAt / updatedAt automatically
    versionKey: false,          // removes __v field from documents
  }
);

// Compound index: sort newest first on the agents list page
agentSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Agent', agentSchema);
