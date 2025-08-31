import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Trash2 } from "lucide-react";
import type { Note } from "@shared/schema";

interface NoteCardProps {
  note: Note;
  onDelete: (noteId: string) => void;
  onToggleFavorite: (noteId: string) => void;
  getTimeAgo: (date: string) => string;
  getWordCount: (content: string) => number;
}

const tagColors: Record<string, string> = {
  Work: "bg-primary/10 text-primary",
  Personal: "bg-green-100 text-green-700",
  Ideas: "bg-purple-100 text-purple-700",
};

export function NoteCard({ note, onDelete, onToggleFavorite, getTimeAgo, getWordCount }: NoteCardProps) {
  const tagColor = tagColors[note.tag || "Personal"] || "bg-gray-100 text-gray-700";

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer group" data-testid={`card-note-${note.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-foreground line-clamp-2" data-testid={`text-note-title-${note.id}`}>
              {note.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1" data-testid={`text-note-updated-${note.id}`}>
              Updated {getTimeAgo((note.updatedAt || note.createdAt || new Date()).toString())}
            </p>
          </div>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(note.id);
              }}
              className={`p-1 ${note.isFavorite ? 'text-yellow-500' : 'text-muted-foreground hover:text-yellow-500'}`}
              data-testid={`button-favorite-${note.id}`}
            >
              <Star className={`w-4 h-4 ${note.isFavorite ? 'fill-current' : ''}`} />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(note.id);
              }}
              className="p-1 text-muted-foreground hover:text-destructive"
              data-testid={`button-delete-${note.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <p className="text-sm text-muted-foreground line-clamp-3 mb-4" data-testid={`text-note-preview-${note.id}`}>
          {note.content}
        </p>
        
        <div className="flex items-center justify-between">
          <Badge className={tagColor} data-testid={`badge-note-tag-${note.id}`}>
            <span className="w-1.5 h-1.5 rounded-full mr-1" style={{
              backgroundColor: note.tag === 'Work' ? 'hsl(var(--primary))' :
                             note.tag === 'Personal' ? '#10b981' : '#8b5cf6'
            }}></span>
            {note.tag}
          </Badge>
          <div className="text-xs text-muted-foreground" data-testid={`text-word-count-${note.id}`}>
            {getWordCount(note.content)} words
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
