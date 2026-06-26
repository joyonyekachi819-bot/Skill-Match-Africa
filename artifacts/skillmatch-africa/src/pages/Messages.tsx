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
      {/* h-full fills the scrollable main area from AppLayout */}
      <div className="flex h-full overflow-hidden">
        {/* Conversations List */}
        <div className={cn(
          "border-r border-border flex flex-col bg-card shrink-0",
          "w-72",
          selectedConvId ? "hidden sm:flex" : "flex w-full sm:w-72"
        )}>
          <div className="px-4 py-4 border-b border-border">
            <h2 className="font-semibold text-sm">Conversations</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {convsLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
              </div>
            ) : !conversations || conversations.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-25" />
                <p className="text-sm font-medium">No conversations yet</p>
                <p className="text-xs mt-1">Start by reaching out to talent or employers</p>
              </div>
            ) : (
              <div className="py-1">
                {conversations.map(conv => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConvId(conv.id)}
                    data-testid={`button-conversation-${conv.id}`}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-3 hover:bg-muted/50 transition-colors text-left mx-1 rounded-lg",
                      selectedConvId === conv.id ? "bg-primary/8 border border-primary/15" : ""
                    )}
                    style={{ width: "calc(100% - 8px)" }}
                  >
                    <Avatar className="w-9 h-9 shrink-0">
                      <AvatarFallback className="bg-secondary/20 text-secondary text-xs font-bold">
                        {conv.participantName.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className="font-semibold text-sm truncate">{conv.participantName}</p>
                        {conv.unreadCount > 0 && (
                          <span className="text-[10px] bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 shrink-0 font-bold">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{conv.lastMessage}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Message Thread */}
        <div className={cn("flex-1 flex flex-col min-w-0", !selectedConvId ? "hidden sm:flex" : "flex")}>
          {selectedConvId && selectedConv ? (
            <>
              <div className="px-5 py-3 border-b border-border flex items-center gap-3 bg-card shrink-0">
                <button
                  onClick={() => setSelectedConvId(null)}
                  className="sm:hidden text-muted-foreground hover:text-foreground text-sm mr-1"
                >
                  ←
                </button>
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-secondary/20 text-secondary text-xs font-bold">
                    {selectedConv.participantName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <p className="font-semibold text-sm">{selectedConv.participantName}</p>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {msgsLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-3/4 rounded-xl" />)}
                  </div>
                ) : !messages || messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-center text-muted-foreground">
                    <div>
                      <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-20" />
                      <p className="text-sm">No messages yet. Start the conversation!</p>
                    </div>
                  </div>
                ) : (
                  messages.map(msg => {
                    const isOwn = msg.senderId === (user?.id ?? 1);
                    return (
                      <div key={msg.id} className={cn("flex gap-2 items-end", isOwn ? "flex-row-reverse" : "")} data-testid={`message-${msg.id}`}>
                        <Avatar className="w-6 h-6 shrink-0 mb-1">
                          <AvatarFallback className={cn("text-[9px] font-bold", isOwn ? "bg-primary/20 text-primary" : "bg-secondary/20 text-secondary")}>
                            {msg.senderName.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className={cn(
                          "px-3.5 py-2.5 rounded-2xl text-sm max-w-xs md:max-w-md leading-relaxed",
                          isOwn
                            ? "bg-primary text-primary-foreground rounded-br-sm"
                            : "bg-muted text-foreground rounded-bl-sm"
                        )}>
                          {msg.content}
                          <p className={cn("text-[10px] mt-1", isOwn ? "text-primary-foreground/50" : "text-muted-foreground")}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <div className="px-4 py-3 border-t border-border bg-card shrink-0">
                <div className="flex gap-2 items-center">
                  <Input
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message..."
                    className="flex-1 rounded-full bg-muted border-0 focus-visible:ring-1"
                    data-testid="input-message"
                  />
                  <Button
                    onClick={handleSend}
                    disabled={!newMessage.trim() || sendMutation.isPending}
                    size="icon"
                    className="bg-primary text-primary-foreground rounded-full h-9 w-9 shrink-0"
                    data-testid="button-send"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-15" />
                <p className="font-semibold">Select a conversation</p>
                <p className="text-sm mt-1 text-muted-foreground">Choose from the list to view messages</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
