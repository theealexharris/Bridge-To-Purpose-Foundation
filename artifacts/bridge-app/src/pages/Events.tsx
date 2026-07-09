import React, { useState } from "react";
import { Link } from "wouter";
import { useListEvents } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users, Video } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Events() {
  const [filter, setFilter] = useState<"all" | "upcoming" | "past">("upcoming");
  
  const { data: eventsData, isLoading } = useListEvents({
    upcoming: filter === "upcoming" ? true : undefined
  });

  return (
    <div className="container mx-auto p-4 py-12">
      <div className="max-w-4xl mx-auto text-center mb-12">
        <h1 className="text-4xl font-serif font-bold text-primary mb-4">Community Events</h1>
        <p className="text-lg text-muted-foreground">Workshops, gatherings, and support groups designed to build connection and foster growth.</p>
      </div>

      <div className="flex justify-center mb-8">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as any)} className="w-full max-w-sm">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="all">All Events</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Card key={i} className="h-64 animate-pulse bg-muted" />)}
        </div>
      ) : eventsData?.data.length === 0 ? (
        <div className="text-center py-20 border rounded-2xl bg-card max-w-2xl mx-auto">
          <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-medium text-primary">No events scheduled</h3>
          <p className="text-muted-foreground mt-2">Check back later for new opportunities to connect.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {eventsData?.data.map((event) => (
            <Card key={event.id} className="flex flex-col group hover:shadow-lg transition-all duration-300">
              <CardContent className="p-0 flex-1 flex flex-col">
                <div className="bg-primary/5 p-6 border-b">
                  <div className="flex justify-between items-start mb-4">
                    <Badge variant={event.isVirtual ? "secondary" : "default"} className="font-medium">
                      {event.isVirtual ? <><Video className="w-3 h-3 mr-1"/> Virtual</> : "In Person"}
                    </Badge>
                    {event.isRegistered && (
                      <Badge className="bg-green-600 hover:bg-green-700">Registered</Badge>
                    )}
                  </div>
                  <h3 className="text-2xl font-bold text-primary mb-2 line-clamp-2">{event.title}</h3>
                  <div className="flex items-center text-secondary font-medium mt-4">
                    <Calendar className="w-4 h-4 mr-2" />
                    {new Date(event.startDate).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                  </div>
                </div>
                
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-muted-foreground line-clamp-3 mb-6 flex-1">{event.description}</p>
                  
                  <div className="space-y-3 text-sm text-foreground/80 mb-6">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground" />
                      <span className="line-clamp-2">{event.location}</span>
                    </div>
                    {event.maxAttendees && (
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span>{event.attendeeCount || 0} / {event.maxAttendees} Attending</span>
                      </div>
                    )}
                  </div>

                  <Link href={`/events/${event.id}`}>
                    <Button className="w-full font-bold group-hover:bg-primary group-hover:text-white transition-colors" variant={event.isRegistered ? "secondary" : "outline"}>
                      {event.isRegistered ? "View Details" : "Register Now"}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
