// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks kosam
import { createContext, useContext, useState } from "react";

// 1.2 Initial conversations dataset kosam
import initialConversations from "../dataset/messages.json";

// 1.3 Storage and ID helpers kosam
import { loadFromStorage, saveToStorage } from "../services/storageService";
import { generateId } from "../utils/helpers";


// ==========================================
// 2. MESSAGE CONTEXT CREATION
// ==========================================

// 2.1 Simulated local messaging context
// NOTE: Idi local browser demo messaging matrame, real-time server communication kadu.
const MessageContext = createContext(null);


// ==========================================
// 3. MESSAGE PROVIDER COMPONENT
// ==========================================

// 3.1 Conversations, drafts, reactions, pin/mute/archive manage chestundi
export function MessageProvider({ children }) {
    // 3.1.1 Conversations list
    const [conversations, setConversations] = useState(() =>
        loadFromStorage("snr_conversations", initialConversations)
    );

    // 3.1.2 Separate drafts per conversation ID
    const [drafts, setDrafts] = useState(() =>
        loadFromStorage("snr_message_drafts", {})
    );

    // 3.1.3 Storage sync helper
    function persistConversations(next) {
        setConversations(next);
        saveToStorage("snr_conversations", next);
    }

    // 3.1.4 Draft save helper
    function setDraft(convId, text) {
        setDrafts((prev) => {
            const next = { ...prev, [convId]: text };
            saveToStorage("snr_message_drafts", next);
            return next;
        });
    }

    // 3.1.5 New message send (text, image, or sharedPostId)
    function sendMessage(convId, { senderId, text = "", image = null, sharedPostId = null, replyToId = null }) {
        const msg = {
            id: generateId("m"),
            senderId,
            text: text.trim(),
            image,
            sharedPostId,
            replyToId,
            reactions: [],
            edited: false,
            createdAt: new Date().toISOString()
        };

        const next = conversations.map((c) =>
            c.id === convId ? { ...c, messages: [...c.messages, msg] } : c
        );
        persistConversations(next);
        setDraft(convId, "");
        return msg;
    }

    // 3.1.6 Edit own message
    function editMessage(convId, msgId, newText) {
        const next = conversations.map((c) => {
            if (c.id !== convId) {
                return c;
            }
            return {
                ...c,
                messages: c.messages.map((m) =>
                    m.id === msgId ? { ...m, text: newText.trim(), edited: true } : m
                )
            };
        });
        persistConversations(next);
    }

    // 3.1.7 Delete own message
    function deleteMessage(convId, msgId) {
        const next = conversations.map((c) => {
            if (c.id !== convId) {
                return c;
            }
            return {
                ...c,
                messages: c.messages.filter((m) => m.id !== msgId)
            };
        });
        persistConversations(next);
    }

    // 3.1.8 React to a message
    function toggleMessageReaction(convId, msgId, emoji) {
        const next = conversations.map((c) => {
            if (c.id !== convId) {
                return c;
            }
            return {
                ...c,
                messages: c.messages.map((m) => {
                    if (m.id !== msgId) {
                        return m;
                    }
                    const exists = m.reactions.includes(emoji);
                    return {
                        ...m,
                        reactions: exists
                            ? m.reactions.filter((r) => r !== emoji)
                            : [...m.reactions, emoji]
                    };
                })
            };
        });
        persistConversations(next);
    }

    // 3.1.9 Mark conversation read
    function markConversationRead(convId) {
        const next = conversations.map((c) =>
            c.id === convId ? { ...c, unreadCount: 0 } : c
        );
        persistConversations(next);
    }

    // 3.1.10 Pin, Mute, Archive toggles
    function toggleConvFlag(convId, flag) {
        const next = conversations.map((c) =>
            c.id === convId ? { ...c, [flag]: !c[flag] } : c
        );
        persistConversations(next);
    }

    // 3.1.11 Create new individual or group conversation
    function createConversation({ participantIds, isGroup = false, name = "" }) {
        // 3.1.11.1 Existing 1-on-1 check
        if (!isGroup && participantIds.length === 2) {
            const existing = conversations.find(
                (c) =>
                    !c.isGroup &&
                    participantIds.every((id) => c.participants.includes(id))
            );
            if (existing) {
                return existing;
            }
        }

        const newConv = {
            id: generateId("conv"),
            isGroup,
            name: name || "New Conversation",
            participants: participantIds,
            pinned: false,
            muted: false,
            archived: false,
            unreadCount: 0,
            messages: []
        };
        persistConversations([newConv, ...conversations]);
        return newConv;
    }

    // 3.1.12 Context provider return
    return (
        <MessageContext.Provider
            value={{
                conversations,
                drafts,
                setDraft,
                sendMessage,
                editMessage,
                deleteMessage,
                toggleMessageReaction,
                markConversationRead,
                toggleConvFlag,
                createConversation
            }}
        >
            {children}
        </MessageContext.Provider>
    );
}


// ==========================================
// 4. CUSTOM HOOK EXPORT
// ==========================================

// 4.1 Message context access cheyadaniki
export function useMessages() {
    const context = useContext(MessageContext);
    if (!context) {
        throw new Error("useMessages must be used inside MessageProvider");
    }
    return context;
}
