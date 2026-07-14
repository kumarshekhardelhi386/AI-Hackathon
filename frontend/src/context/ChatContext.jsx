/**
 * src/context/ChatContext.jsx
 *
 * React context that scopes active-conversation state to the Chat page.
 *
 * Why a context?
 *   ChatPage has two sibling subtrees — ConversationList and ChatWindow —
 *   both of which need to know the active conversationId and react to it
 *   changing.  Lifting state to ChatPage and prop-drilling would couple
 *   unrelated components.  Context keeps the shared state close to its
 *   consumers without involving the global app state.
 *
 * Usage:
 *   // Wrap the page:
 *   <ChatProvider><ChatPage /></ChatProvider>
 *
 *   // Consume in any child:
 *   const { activeId, setActiveId } = useChatContext();
 */

import React, { createContext, useContext, useState } from 'react';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const [activeConversationId, setActiveConversationId] = useState(null);

  return (
    <ChatContext.Provider value={{ activeConversationId, setActiveConversationId }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChatContext must be used inside <ChatProvider>');
  return ctx;
};

export default ChatContext;
