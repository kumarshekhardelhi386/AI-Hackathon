/**
 * src/components/chat/ConversationList.jsx
 *
 * Left-panel list of all conversations for the current agent filter.
 * Highlights the active conversation and lets the user start a new one.
 *
 * Props:
 *   conversations   {Conversation[]}
 *   activeId        {string|null}
 *   onSelect        {function(id)}
 *   onNew           {function}
 *   loading         {boolean}
 */

import React from 'react';
import {
  Box, List, ListItemButton, ListItemText,
  Typography, Button, Divider, Skeleton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

const ConversationList = ({
  conversations = [],
  activeId,
  onSelect,
  onNew,
  loading = false,
}) => (
  <Box
    sx={{
      width: 260,
      flexShrink: 0,
      borderRight: '1px solid',
      borderColor: 'divider',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
    }}
  >
    {/* Header */}
    <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Typography variant="subtitle2" fontWeight={700}>
        Conversations
      </Typography>
      <Button size="small" startIcon={<AddIcon />} onClick={onNew}>
        New
      </Button>
    </Box>

    <Divider />

    {/* List */}
    <List dense sx={{ flex: 1, overflowY: 'auto', py: 0 }}>
      {loading
        ? Array.from({ length: 4 }).map((_, i) => (
            <Box key={i} sx={{ px: 2, py: 1 }}>
              <Skeleton variant="text" />
            </Box>
          ))
        : conversations.map((conv) => (
            <ListItemButton
              key={conv._id}
              selected={conv._id === activeId}
              onClick={() => onSelect(conv._id)}
            >
              <ListItemText
                primary={conv.title}
                primaryTypographyProps={{ noWrap: true, variant: 'body2' }}
              />
            </ListItemButton>
          ))}
    </List>
  </Box>
);

export default ConversationList;
