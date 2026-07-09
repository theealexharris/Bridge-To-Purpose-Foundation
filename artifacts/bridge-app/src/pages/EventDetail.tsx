import React from "react";
import { useRoute, Link } from "wouter";
import { useGetEvent, useRegisterForEvent, getGetEventQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, MapPin, Users, Video, ArrowLeft, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function EventDetail() {
  const [match, params] = useRoute("/events/:id");
  const id = match && params?.id ? parseInt(params.id, 10) : 0;
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: event, isLoading } = useGetEvent(id, {
    query: { enabled: !!id }
  });
  
  const registerMutation = useRegisterForEvent();

  if (isLoading) return <div className="container mx-auto p-4 py-8 max-w-4xl"><Skeleton className="h-[400px] w-full" /></div>;
  if (!event) return <div className="container mx-auto p-4 py-8">Event not found.</div>;

  const handleRegister = () => {
    registerMutation.mutate({ id }, {
      onSuccess: (res) => {
        toast({ title: res.message });
        queryClient.invalidateQueries({ queryKey: getGetEventQueryKey(id) });
      },
      onError: (err: any) => {
        toast({ title: "Registration failed", description: err.message, variant: "destructive" });
      }
    });
  };

  const isFull = event.maxAttendees && event.attendeeCount && event.attendeeCount >= event.maxAttendees;

  return (
    <div className="container mx-auto p-4 py-12 max-w-4xl space-y-8">
      <Link href="/events" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Events
      </Link>
      
      <div className="bg-primary text-white rounded-3xl p-8 md:p-12 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex gap-2 mb-6">
            <Badge variant="outline" className="text-white border-white/30 bg-white/10 backdrop-blur">
              {event.isVirtual ? "Virtual Event" : "In Person"}
            </Badge>
            {event.isRegistered && (
              <Badge className="bg-green-500/20 text-green-300 border-green-500/30 backdrop-blur">
                You're Registered
              </Badge>
            )}
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6 leading-tight max-w-2xl">{event.title}</h1>
          <div className="flex flex-wrap items-center gap-6 text-white/80 font-medium">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-accent" />
              {new Date(event.startDate).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-accent" />
              {new Date(event.startDate).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
            </div>
          </div>
        </div>
        {/* Decorative circle */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-accent rounded-full opacity-10 blur-3xl" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <div>
            <h2 className="text-2xl font-serif font-bold text-primary mb-4">About this event</h2>
            <div className="prose prose-sm md:prose-base max-w-none text-foreground/80 leading-relaxed whitespace-pre-wrap">
              {event.description}
            </div>
          </div>
          
          {event.tags && event.tags.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">Topics</h3>
              <div className="flex flex-wrap gap-2">
                {event.tags.map(tag => (
                  <Badge key={tag} variant="secondary">{tag}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6 space-y-6">
              <div>
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">Location</h3>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-secondary shrink-0" />
                  <p className="text-primary font-medium">{event.location}</p>
                </div>
              </div>

              {event.maxAttendees && (
                <div>
                  <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">Availability</h3>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="flex items-center gap-2 text-muted-foreground"><Users className="w-4 h-4"/> Registered</span>
                    <span className="font-bold text-primary">{event.attendeeCount || 0} / {event.maxAttendees}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-secondary h-2 rounded-full transition-all" 
                      style={{ width: `${Math.min(100, ((event.attendeeCount || 0) / event.maxAttendees) * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t">
                {event.isRegistered ? (
                  <div className="text-center space-y-3">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <p className="font-bold text-primary">You're on the list!</p>
                    <p className="text-sm text-muted-foreground">We look forward to seeing you.</p>
                  </div>
                ) : (
                  <Button 
                    className={`w-full font-bold h-12 text-lg ${isFull ? "bg-muted text-muted-foreground" : "bg-accent text-primary hover:bg-accent/90"}`} 
                    disabled={isFull || registerMutation.isPending}
                    onClick={handleRegister}
                  >
                    {isFull ? "Event Full" : registerMutation.isPending ? "Registering..." : "Register to Attend"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
