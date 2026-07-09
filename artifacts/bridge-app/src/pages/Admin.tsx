import React from "react";
import { useLocation } from "wouter";
import { useGetMe, useGetAdminStats, useListUsers, useUpdateUser, useListTestimonials, useApproveTestimonial, getGetAdminStatsQueryKey, getListTestimonialsQueryKey, getListUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Activity, Users, FileText, Heart, ShieldAlert, Check } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Admin() {
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: user, isLoading: userLoading } = useGetMe({ query: { retry: false } });
  
  if (!userLoading && user?.role !== "admin") {
    setLocation("/");
    return null;
  }

  const { data: stats } = useGetAdminStats({ query: { enabled: user?.role === "admin" } });
  const { data: usersData } = useListUsers({}, { query: { enabled: user?.role === "admin" } });
  const { data: testimonialsData } = useListTestimonials();

  const updateUserMutation = useUpdateUser();
  const approveTestimonialMutation = useApproveTestimonial();

  const handleRoleUpdate = (userId: number, newRole: string) => {
    updateUserMutation.mutate({ id: userId, data: { role: newRole } }, {
      onSuccess: () => {
        toast({ title: "User role updated" });
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
      }
    });
  };

  const handleApproveTestimonial = (id: number, approved: boolean) => {
    approveTestimonialMutation.mutate({ id, data: { approved } }, {
      onSuccess: () => {
        toast({ title: approved ? "Testimonial approved" : "Testimonial rejected" });
        queryClient.invalidateQueries({ queryKey: getListTestimonialsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
      }
    });
  };

  if (userLoading || !user) return <div className="p-8">Loading admin panel...</div>;

  return (
    <div className="container mx-auto p-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-primary">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage users, resources, events, and moderation.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Resources</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalResources || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Donations</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats?.totalDonationAmount?.toLocaleString() || 0}</div>
            <p className="text-xs text-muted-foreground">{stats?.totalDonations || 0} total donations</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <ShieldAlert className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{stats?.pendingTestimonials || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="testimonials">Testimonials Queue</TabsTrigger>
        </TabsList>
        
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Platform Users</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Population</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersData?.data?.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.firstName} {u.lastName}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell className="capitalize">{u.populationServed || "-"}</TableCell>
                      <TableCell>
                        <Select
                          defaultValue={u.role}
                          onValueChange={(val) => handleRoleUpdate(u.id, val)}
                        >
                          <SelectTrigger className="w-[130px] h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="beneficiary">Beneficiary</SelectItem>
                            <SelectItem value="mentor">Mentor</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="testimonials">
          <Card>
            <CardHeader>
              <CardTitle>Pending Testimonials</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {testimonialsData?.data?.filter(t => !t.approved).length === 0 ? (
                <p className="text-muted-foreground text-sm">No pending testimonials to review.</p>
              ) : (
                testimonialsData?.data?.filter(t => !t.approved).map((t) => (
                  <div key={t.id} className="p-4 border rounded-lg flex justify-between items-start gap-4">
                    <div>
                      <h4 className="font-bold text-primary">{t.name}</h4>
                      <p className="text-sm text-muted-foreground mb-2">Category: <span className="capitalize">{t.category}</span></p>
                      <blockquote className="italic border-l-4 pl-4 text-muted-foreground">"{t.quote}"</blockquote>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" onClick={() => handleApproveTestimonial(t.id, true)} className="bg-green-600 hover:bg-green-700">
                        <Check className="h-4 w-4 mr-1" /> Approve
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
