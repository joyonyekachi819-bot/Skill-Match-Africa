import { useState } from "react";
import { useListConversations, useGetConversation, useSendMessage, getListConversationsQueryKey, getGetConversationQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { getStoredUser } from "@/lib/auth";
import { Send, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Messages() {
  const user = getStoredUser();
  const queryClient = useQueryClient();
  const [selectedConvId, setSelectedConvId] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState("");

  const { data: conversations, isLoading: convsLoading } = useListConversations();
  const { data: messages, isLoading: msgsLoading } = useGetConversation(
    selectedConvId ?? 0,
    { query: { enabled: !!selectedConvId, queryKey: getGetConversationQueryKey(selectedConvId ?? 0) } }
  );
  const sendMutation = useSendMessage();

  function handleSend() {
    if (!newMessage.trim() || !selectedConvId) return;
    sendMutation.mutate({ data: { conversationId: selectedConvId, content: newMessage.trim() } }, {
      onSuccess: () => {
        setNewMessage("");
        queryClient.invalidateQueries({ queryKey: getGetConversationQueryKey(selectedConvId) });
        queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() });
      },
    });
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  const selectedConv = conversations?.find(c => c.id === selectedConvId);

  return (
    <AppLayout>
      <div className="flex h-screen overflow-hidden">
        {/* Conversations List */}
        <div className="w-72 border-r border-border flex flex-col bg-card">
          <div className="px-4 py-4 border-b border-border">
            <h2 className="font-bold">Messages</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {convsLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : !conversations || conversations.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground text-sm">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>No conversations yet</p>
              </div>
            ) : (
              <div>
                {conversations.map(conv => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConvId(conv.id)}
                    data-testid={`button-conversation-${conv.id}`}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors text-left border-b border-border/50",
                      selectedConvId === conv.id ? "bg-primary/5 border-l-2 border-l-primary" : ""
                    )}
                  >
                    <Avatar className="w-9 h-9 shrink-0">
                      <AvatarFallback className="bg-secondary/20 text-secondary text-xs font-bold">
                        {conv.participantName.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm truncate">{conv.participantName}</p>
                        {conv.unreadCount > 0 && (
                          <span className="text-xs bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 shrink-0">{conv.unreadCount}</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{conv.lastMessage}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Message Thread */}
        <div className="flex-1 flex flex-col">
          {selectedConvId && selectedConv ? (
            <>
              <div className="px-6 py-4 border-b border-border flex items-center gap-3 bg-card">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-secondary/20 text-secondary text-xs font-bold">
                    {selectedConv.participantName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <p className="font-semibold text-sm">{selectedConv.participantName}</p>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {msgsLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-3/4" />)}
                  </div>
                ) : !messages || messages.length === 0 ? (
                  <div className="text-center text-muted-foreground text-sm py-8">
                    No messages yet. Start the conversation!
                  </div>
                ) : (
                  messages.map(msg => {
                    const isOwn = msg.senderId === (user?.id ?? 1);
                    return (
                      <div key={msg.id} className={cn("flex gap-2", isOwn ? "flex-row-reverse" : "")} data-testid={`message-${msg.id}`}>
                        <Avatar className="w-7 h-7 shrink-0">
                          <AvatarFallback className="bg-primary/20 text-primary text-xs">
                            {msg.senderName.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className={cn(
                          "px-3 py-2 rounded-2xl text-sm max-w-xs md:max-w-md",
                          isOwn ? "bg-primary text-primary-foreground" : "bg-card border border-border"
                        )}>
                          {msg.content}
                          <p className={cn("text-xs mt-1", isOwn ? "text-primary-foreground/60" : "text-muted-foreground")}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <div className="px-6 py-4 border-t border-border bg-card">
                <div className="flex gap-3">
                  <Input
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message..."
                    data-testid="input-message"
                  />
                  <Button onClick={handleSend} disabled={!newMessage.trim() || sendMutation.isPending} className="bg-primary text-primary-foreground shrink-0" data-testid="button-send">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-medium">Select a conversation</p>
                <p className="text-sm mt-1">Choose from the list to view messages</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
