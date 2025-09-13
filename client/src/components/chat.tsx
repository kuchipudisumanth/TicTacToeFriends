import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { insertMessageSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Message, Player } from "@shared/schema";
import { z } from "zod";

interface ChatProps {
  roomId: string;
  currentPlayer: Player | null;
}

const messageFormSchema = insertMessageSchema.extend({
  content: z.string().min(1, "Message cannot be empty").max(500, "Message too long")
});

type MessageFormData = z.infer<typeof messageFormSchema>;

export function Chat({ roomId, currentPlayer }: ChatProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const form = useForm<MessageFormData>({
    resolver: zodResolver(messageFormSchema),
    defaultValues: {
      content: ""
    }
  });

  // Fetch messages
  const { data: messages = [], isLoading } = useQuery<Message[]>({
    queryKey: [`/api/rooms/${roomId}/messages`],
    refetchInterval: 1000, // Poll every second for new messages
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: MessageFormData) => {
      const response = await apiRequest("POST", `/api/rooms/${roomId}/messages`, {
        ...data,
        playerId: currentPlayer?.id
      });
      return response.json();
    },
    onSuccess: () => {
      // Invalidate messages to refetch
      queryClient.invalidateQueries({
        queryKey: [`/api/rooms/${roomId}/messages`]
      });
      // Reset form
      form.reset();
    }
  });

  const onSubmit = (data: MessageFormData) => {
    if (!currentPlayer) return;
    sendMessageMutation.mutate(data);
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (!isExpanded) {
    return (
      <Card className="glassmorphism w-80">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center justify-between text-white">
            Chat
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(true)}
              className="text-white/70 hover:text-white"
              data-testid="button-expand-chat"
            >
              Expand
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-slate-300 text-sm">Click expand to view and send messages</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glassmorphism w-80 h-96 flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center justify-between text-white">
          Chat
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(false)}
            className="text-white/70 hover:text-white"
            data-testid="button-collapse-chat"
          >
            Collapse
          </Button>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col gap-4 pt-0">
        {/* Messages Area */}
        <ScrollArea className="flex-1 pr-2" data-testid="chat-messages">
          <div className="space-y-2">
            {isLoading ? (
              <div className="text-slate-300 text-sm">Loading messages...</div>
            ) : messages.length === 0 ? (
              <div className="text-slate-300 text-sm">No messages yet. Start the conversation!</div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`p-2 rounded-lg text-sm ${
                    message.playerId === currentPlayer?.id
                      ? 'bg-primary/20 border border-primary/30 ml-4'
                      : 'bg-white/5 border border-white/10 mr-4'
                  }`}
                  data-testid={`message-${message.id}`}
                >
                  <div className="text-white/80 font-medium text-xs mb-1">
                    {message.playerId === currentPlayer?.id ? 'You' : 'Opponent'}
                    <span className="text-white/50 ml-2">
                      {formatTime(message.sentAt)}
                    </span>
                  </div>
                  <div className="text-white">{message.content}</div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Message Input */}
        {currentPlayer && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2">
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Type a message..."
                        className="bg-white/5 border-white/20 text-white placeholder:text-white/50"
                        disabled={sendMessageMutation.isPending}
                        data-testid="input-chat-message"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                size="sm"
                disabled={!form.watch("content")?.trim() || sendMessageMutation.isPending}
                className="px-3"
                data-testid="button-send-message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </Form>
        )}

        {!currentPlayer && (
          <div className="text-slate-300 text-sm text-center">
            Join the game to send messages
          </div>
        )}
      </CardContent>
    </Card>
  );
}