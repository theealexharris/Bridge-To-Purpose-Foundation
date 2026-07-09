import React from "react";
import { useGetMe, useGetProfile, useListResources, useListEvents, useListDonations } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Bookmark, Heart, AlertCircle } from "lucide-react";

export default function Dashboard() {
  const [_, setLocation] = useLocation();
  const { data: user, isLoading: userLoading, error } = useGetMe({
    query: { retry: false }
  });
  const { data: profile } = useGetProfile({ query: { enabled: !!user } });
  
  // Example limits for dashboard
  const { data: resources } = useListResources({ limit: 5 });
  const { data: events } = useListEvents({ limit: 3 });
  const { data: donations } = useListDonations();

  if (error) {
    setLocation("/login");
    return null;
  }

  if (userLoading) {
    return <div className="p-8 space-y-4"><Skeleton className="h-12 w-1/3" /><Skeleton className="h-64 w-full" /></div>;
  }

  return (
    <div className="container mx-auto p-4 py-8 max-w-6xl space-y-8">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">Welcome back, {user?.firstName}</h1>
          <p className="text-muted-foreground">Here is your Bridge to Purpose dashboard.</p>
        </div>
        <Link href="/profile">
          <Button variant="outline">Edit Profile</Button>
        </Link>
      </div>

      {!profile?.bio && (
        <Card className="bg-accent/10 border-accent/20">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <AlertCircle className="text-accent h-6 w-6" />
              <div>
                <h3 className="font-bold text-primary">Complete Your Profile</h3>
                <p className="text-sm text-muted-foreground">Tell us more about yourself so we can recommend better resources.</p>
              </div>
            </div>
            <Link href="/profile">
              <Button className="bg-accent text-primary hover:bg-accent/90">Update Now</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Saved Resources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bookmark className="h-5 w-5 text-secondary" /> Saved Resources
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {resources?.data?.filter(r => r.isFavorited).length === 0 ? (
              <p className="text-sm text-muted-foreground">No saved resources yet.</p>
            ) : (
              resources?.data?.filter(r => r.isFavorited).slice(0, 3).map(resource => (
                <Link key={resource.id} href={`/resources/${resource.id}`} className="block group">
                  <div className="p-3 rounded-lg border bg-card hover:bg-accent/5 transition-colors">
                    <h4 className="font-medium text-primary group-hover:text-secondary">{resource.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{resource.category}</p>
                  </div>
                </Link>
              ))
            )}
            <Link href="/resources" className="block text-sm text-primary font-medium hover:underline mt-4">
              Browse all resources &rarr;
            </Link>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-secondary" /> My Events
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {events?.data?.filter(e => e.isRegistered).length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming registered events.</p>
            ) : (
              events?.data?.filter(e => e.isRegistered).slice(0, 3).map(event => (
                <Link key={event.id} href={`/events/${event.id}`} className="block group">
                  <div className="p-3 rounded-lg border bg-card hover:bg-accent/5 transition-colors">
                    <h4 className="font-medium text-primary group-hover:text-secondary truncate">{event.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{new Date(event.startDate).toLocaleDateString()}</p>
                  </div>
                </Link>
              ))
            )}
            <Link href="/events" className="block text-sm text-primary font-medium hover:underline mt-4">
              Find events &rarr;
            </Link>
          </CardContent>
        </Card>

        {/* Donation History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Heart className="h-5 w-5 text-secondary" /> My Impact
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {donations?.length === 0 ? (
              <p className="text-sm text-muted-foreground">You haven't made any donations yet.</p>
            ) : (
              donations?.slice(0, 3).map((donation: any) => (
                <div key={donation.id} className="p-3 rounded-lg border bg-card flex justify-between items-center">
                  <div>
                    <h4 className="font-medium text-primary">${donation.amount}</h4>
                    <p className="text-xs text-muted-foreground">{new Date(donation.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full capitalize">{donation.status}</span>
                </div>
              ))
            )}
            <Link href="/donate" className="block text-sm text-primary font-medium hover:underline mt-4">
              Make a donation &rarr;
            </Link>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
