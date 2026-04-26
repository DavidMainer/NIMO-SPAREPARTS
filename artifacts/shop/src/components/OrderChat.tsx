import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListOrderMessages,
  useSendOrderMessage,
  getListOrderMessagesQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Send, MessageCircle } from "lucide-react";
import { format } from "date-fns";

interface Props {
  orderId: number;
  title?: string;
}

export function OrderChat({ orderId, title }: Props) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = getListOrderMessagesQueryKey(orderId);
  const { data: messages = [] } = useListOrderMessages(orderId, {
    query: {
      queryKey,
      refetchInterval: 5000,
    },
  });
  const sendMutation = useSendOrderMessage();
  const [body, setBody] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;
    try {
      await sendMutation.mutateAsync({ id: orderId, data: { body: text } });
      setBody("");
      queryClient.invalidateQueries({ queryKey });
    } catch {
      // toast handled via UI silence; user retries
    }
  };

  return (
    <Card>
      <CardContent className="p-0">
        <div className="px-5 py-3 border-b flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-primary" />
          <h3 className="font-medium text-sm">
            {title ?? "Order conversation"}
          </h3>
        </div>

        <div ref={scrollRef} className="max-h-72 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">
              No messages yet. Start the conversation below.
            </p>
          ) : (
            messages.map((m) => {
              const mine = user?.id === m.senderId;
              return (
                <div
                  key={m.id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${
                      mine
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-muted rounded-bl-sm"
                    }`}
                  >
                    {!mine && (
                      <div className="text-[10px] uppercase tracking-wide opacity-70 mb-0.5">
                        {m.senderName} · {m.senderRole}
                      </div>
                    )}
                    <div className="whitespace-pre-wrap break-words">{m.body}</div>
                    <div
                      className={`text-[10px] mt-1 ${
                        mine ? "text-primary-foreground/70" : "text-muted-foreground"
                      }`}
                    >
                      {format(new Date(m.createdAt), "MMM d, h:mm a")}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={send} className="border-t p-3 flex gap-2">
          <Input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Type a message…"
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={sendMutation.isPending || !body.trim()}
            size="icon"
            className="shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
