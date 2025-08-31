import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CreateNoteDialog } from "@/components/create-note-dialog";
import { NoteCard } from "@/components/note-card";
import { StickyNote, Plus, Search, Star, Trash2, Grid3X3, List, User, Menu } from "lucide-react";
import type { Note, User as UserType } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  // Fetch user info
  const { data: user, isLoading: userLoading } = useQuery<UserType>({
    queryKey: ["/api/user"],
    retry: false,
  });

  // Fetch notes
  const { data: notes = [], isLoading: notesLoading, error } = useQuery<Note[]>({
    queryKey: ["/api/notes"],
    retry: false,
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        localStorage.removeItem('authToken');
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  // Delete note mutation
  const deleteNoteMutation = useMutation({
    mutationFn: async (noteId: string) => {
      await apiRequest("DELETE", `/api/notes/${noteId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      toast({
        title: "Note deleted",
        description: "Your note has been deleted successfully.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          localStorage.removeItem('authToken');
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (noteId: string) => {
      const response = await apiRequest("PATCH", `/api/notes/${noteId}/favorite`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          localStorage.removeItem('authToken');
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDeleteNote = (noteId: string) => {
    deleteNoteMutation.mutate(noteId);
  };

  const handleToggleFavorite = (noteId: string) => {
    toggleFavoriteMutation.mutate(noteId);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    window.location.href = "/api/logout";
  };

  // Filter notes based on search query
  const filteredNotes = notes.filter((note: Note) =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const favoriteNotes = notes.filter((note: Note) => note.isFavorite);
  const totalNotes = notes.length;

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase() || 'U';
  };

  const getWordCount = (content: string) => {
    return content.trim().split(/\s+/).length;
  };

  const getTimeAgo = (date: string) => {
    const now = new Date();
    const past = new Date(date);
    const diffInHours = Math.floor((now.getTime() - past.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return "Yesterday";
    return `${Math.floor(diffInHours / 24)} days ago`;
  };

  if (userLoading || notesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-gradient-to-r from-primary to-blue-500 rounded-lg flex items-center justify-center">
              <StickyNote className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">NoteApp</h1>
              <p className="text-sm text-muted-foreground" data-testid="text-user-email">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-64"
                data-testid="input-search"
              />
            </div>

            {/* User Menu */}
            <div className="relative">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-primary to-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium" data-testid="text-user-initials">
                    {getInitials(user?.firstName, user?.lastName)}
                  </span>
                </div>
                <span className="hidden md:block text-sm font-medium" data-testid="text-user-firstname">
                  {user?.firstName}
                </span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleLogout}
                  className="text-muted-foreground hover:text-foreground"
                  data-testid="button-logout"
                >
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 bg-card border-r border-border p-6 hidden lg:block">
          <div className="space-y-6">
            {/* Create Note Button */}
            <CreateNoteDialog 
              open={showCreateDialog} 
              onOpenChange={setShowCreateDialog}
              trigger={
                <Button 
                  className="w-full bg-gradient-to-r from-primary to-blue-500"
                  data-testid="button-create-note-sidebar"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Note
                </Button>
              }
            />

            {/* Categories */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Categories</h3>
              <nav className="space-y-1">
                <Button
                  variant="secondary"
                  className="w-full justify-start"
                  data-testid="button-all-notes"
                >
                  <StickyNote className="w-4 h-4 mr-3 text-primary" />
                  All Notes
                  <Badge variant="secondary" className="ml-auto" data-testid="badge-total-notes">
                    {totalNotes}
                  </Badge>
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground hover:text-foreground"
                  data-testid="button-favorites"
                >
                  <Star className="w-4 h-4 mr-3" />
                  Favorites
                  <span className="ml-auto text-xs" data-testid="text-favorite-count">
                    {favoriteNotes.length}
                  </span>
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground hover:text-foreground"
                  data-testid="button-trash"
                >
                  <Trash2 className="w-4 h-4 mr-3" />
                  Trash
                  <span className="ml-auto text-xs">0</span>
                </Button>
              </nav>
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Tags</h3>
              <div className="space-y-1">
                <Badge variant="secondary" className="mr-2 mb-2">
                  <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                  Work
                </Badge>
                <Badge variant="secondary" className="mr-2 mb-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Personal
                </Badge>
                <Badge variant="secondary" className="mr-2 mb-2">
                  <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                  Ideas
                </Badge>
              </div>
            </div>
          </div>
        </aside>

        {/* Notes Grid */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Welcome back, <span data-testid="text-welcome-name">{user?.firstName}</span>!
                </h2>
                <p className="text-muted-foreground">
                  You have <span data-testid="text-total-notes">{totalNotes}</span> notes in your collection
                </p>
              </div>

              {/* Mobile Create Button */}
              <CreateNoteDialog 
                open={showCreateDialog} 
                onOpenChange={setShowCreateDialog}
                trigger={
                  <Button 
                    className="lg:hidden bg-gradient-to-r from-primary to-blue-500 rounded-full p-3"
                    data-testid="button-create-note-mobile"
                  >
                    <Plus className="w-6 h-6" />
                  </Button>
                }
              />

              {/* View Options */}
              <div className="hidden lg:flex items-center space-x-2">
                <Button size="sm" variant="secondary" data-testid="button-grid-view">
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" data-testid="button-list-view">
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Notes Grid */}
            {filteredNotes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredNotes.map((note: Note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onDelete={handleDeleteNote}
                    onToggleFavorite={handleToggleFavorite}
                    getTimeAgo={getTimeAgo}
                    getWordCount={getWordCount}
                  />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="text-center py-16" data-testid="empty-state">
                <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                  <StickyNote className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">No notes yet</h3>
                <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                  Start organizing your thoughts by creating your first note. Click the button below to get started.
                </p>
                <CreateNoteDialog 
                  open={showCreateDialog} 
                  onOpenChange={setShowCreateDialog}
                  trigger={
                    <Button 
                      className="bg-gradient-to-r from-primary to-blue-500"
                      data-testid="button-create-first-note"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Your First Note
                    </Button>
                  }
                />
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border px-6 py-4">
        <div className="flex items-center justify-around">
          <Button variant="ghost" className="flex flex-col items-center space-y-1 text-primary" data-testid="button-mobile-notes">
            <StickyNote className="w-5 h-5" />
            <span className="text-xs font-medium">Notes</span>
          </Button>
          <Button variant="ghost" className="flex flex-col items-center space-y-1 text-muted-foreground" data-testid="button-mobile-search">
            <Search className="w-5 h-5" />
            <span className="text-xs">Search</span>
          </Button>
          <CreateNoteDialog 
            open={showCreateDialog} 
            onOpenChange={setShowCreateDialog}
            trigger={
              <div className="flex flex-col items-center space-y-1">
                <div className="w-12 h-12 bg-gradient-to-r from-primary to-blue-500 rounded-full flex items-center justify-center -mt-2">
                  <Plus className="w-6 h-6 text-white" />
                </div>
              </div>
            }
          />
          <Button variant="ghost" className="flex flex-col items-center space-y-1 text-muted-foreground" data-testid="button-mobile-favorites">
            <Star className="w-5 h-5" />
            <span className="text-xs">Favorites</span>
          </Button>
          <Button variant="ghost" className="flex flex-col items-center space-y-1 text-muted-foreground" data-testid="button-mobile-profile">
            <User className="w-5 h-5" />
            <span className="text-xs">Profile</span>
          </Button>
        </div>
      </nav>
    </div>
  );
}
