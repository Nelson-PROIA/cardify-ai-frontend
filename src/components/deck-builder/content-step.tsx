"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  FileText, 
  Link, 
  Upload, 
  X, 
  CheckCircle, 
  AlertCircle,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ContentSource {
  id: string;
  type: 'paste' | 'file' | 'url';
  content?: string | undefined;
  file?: File | undefined;
  url?: string | undefined;
  status: 'pending' | 'processing' | 'success' | 'error';
  error?: string | undefined;
}

interface ContentStepProps {
  sources: ContentSource[];
  pastedText: string;
  syllabusKeywords: string[];
  privacy: 'private' | 'org' | 'public';
  onSourcesChange: (sources: ContentSource[]) => void;
  onPastedTextChange: (text: string) => void;
  onSyllabusKeywordsChange: (keywords: string[]) => void;
  onPrivacyChange: (privacy: 'private' | 'org' | 'public') => void;
  onContinue: () => void;
  canContinue: boolean;
}

export function ContentStep({
  sources,
  pastedText,
  syllabusKeywords,
  privacy,
  onSourcesChange,
  onPastedTextChange,
  onSyllabusKeywordsChange,
  onPrivacyChange,
  onContinue,
  canContinue
}: ContentStepProps) {
  const [newKeyword, setNewKeyword] = useState("");

  const addSource = (type: 'paste' | 'file' | 'url', content?: string, file?: File, url?: string) => {
    const newSource: ContentSource = {
      id: Date.now().toString(),
      type,
      content,
      file,
      url,
      status: 'pending'
    };
    onSourcesChange([...sources, newSource]);
    
    // Simulate processing
    setTimeout(() => {
      onSourcesChange(sources.map(s => 
        s.id === newSource.id ? { ...s, status: 'success' } : s
      ));
    }, 1000);
  };

  const removeSource = (id: string) => {
    onSourcesChange(sources.filter(s => s.id !== id));
  };

  const addKeyword = () => {
    if (newKeyword.trim() && !syllabusKeywords.includes(newKeyword.trim())) {
      onSyllabusKeywordsChange([...syllabusKeywords, newKeyword.trim()]);
      setNewKeyword("");
    }
  };

  const removeKeyword = (keyword: string) => {
    onSyllabusKeywordsChange(syllabusKeywords.filter(k => k !== keyword));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 25 * 1024 * 1024) {
        alert("File exceeds 25 MB limit.");
        return;
      }
      if (!['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
        alert("Unsupported file type. Use PDF or DOCX.");
        return;
      }
      addSource('file', undefined, file);
    }
  };

  const handleUrlAdd = () => {
    const url = (document.getElementById('url-input') as HTMLInputElement)?.value;
    if (url) {
      addSource('url', undefined, undefined, url);
      (document.getElementById('url-input') as HTMLInputElement).value = '';
    }
  };

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">Content</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Content Tabs */}
        <Tabs defaultValue="paste" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="paste">Paste</TabsTrigger>
            <TabsTrigger value="file">File</TabsTrigger>
            <TabsTrigger value="url">URL</TabsTrigger>
          </TabsList>
          
          <TabsContent value="paste" className="space-y-3">
            <div>
              <Label htmlFor="pasted-text" className="text-sm">Paste text</Label>
              <Textarea
                id="pasted-text"
                placeholder="Paste notes or excerpts..."
                value={pastedText}
                onChange={(e) => onPastedTextChange(e.target.value)}
                className="min-h-[150px] resize-none mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Minimum ~200 characters for good results
              </p>
              <p className="text-xs text-muted-foreground">
                {pastedText.length} characters
              </p>
            </div>
            {pastedText.length >= 200 && (
              <Button 
                onClick={() => addSource('paste', pastedText)}
                size="sm"
                className="w-full"
              >
                Add Text
              </Button>
            )}
          </TabsContent>
          
          <TabsContent value="file" className="space-y-3">
            <div>
              <Label className="text-sm">Upload PDF/DOCX</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center mt-1">
                <Upload className="h-6 w-6 mx-auto mb-2 text-gray-400" />
                <p className="text-xs text-muted-foreground mb-2">
                  ≤25 MB. Scanned PDFs auto-OCR.
                </p>
                <Input
                  type="file"
                  accept=".pdf,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <Label htmlFor="file-upload" className="cursor-pointer">
                  <Button variant="outline" size="sm">Choose File</Button>
                </Label>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="url" className="space-y-3">
            <div>
              <Label htmlFor="url-input" className="text-sm">URL</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="url-input"
                  type="url"
                  placeholder="https://..."
                  className="flex-1"
                />
                <Button onClick={handleUrlAdd} size="sm">Add URL</Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                We'll fetch main article text; paywalled pages may fail.
              </p>
            </div>
          </TabsContent>
        </Tabs>

        {/* Sources List */}
        {sources.length > 0 && (
          <div className="space-y-2">
            <Label className="text-sm">Sources</Label>
            {sources.map((source) => (
              <div key={source.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  {source.type === 'paste' && <FileText className="h-3 w-3" />}
                  {source.type === 'file' && <Upload className="h-3 w-3" />}
                  {source.type === 'url' && <Link className="h-3 w-3" />}
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">
                      {source.type === 'paste' && 'Text content'}
                      {source.type === 'file' && source.file?.name}
                      {source.type === 'url' && source.url}
                    </span>
                    
                    {source.status === 'pending' && (
                      <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
                    )}
                    {source.status === 'success' && (
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    )}
                    {source.status === 'error' && (
                      <AlertCircle className="h-3 w-3 text-red-600" />
                    )}
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeSource(source.id)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        )}

        <Separator />

        {/* Syllabus / Keywords */}
        <div className="space-y-3">
          <Label className="text-sm">Key terms (optional)</Label>
          <div className="flex gap-2">
            <Input
              placeholder="e.g., 'ATP synthase', 'electron transport chain'"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
              className="flex-1"
              size={1}
            />
            <Button onClick={addKeyword} variant="outline" size="sm">Add</Button>
          </div>
          <p className="text-xs text-muted-foreground">
            We prioritize these important terms
          </p>
          
          {syllabusKeywords.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {syllabusKeywords.map((keyword) => (
                <Badge key={keyword} variant="secondary" className="gap-1 text-xs">
                  {keyword}
                  <X 
                    className="h-2.5 w-2.5 cursor-pointer" 
                    onClick={() => removeKeyword(keyword)}
                  />
                </Badge>
              ))}
            </div>
          )}
        </div>

        <Separator />

        {/* Privacy */}
        <div className="space-y-2">
          <Label className="text-sm">Privacy</Label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="privacy"
                value="private"
                checked={privacy === 'private'}
                onChange={(e) => onPrivacyChange(e.target.value as any)}
              />
              <span className="text-xs">Private (default)</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="privacy"
                value="org"
                checked={privacy === 'org'}
                onChange={(e) => onPrivacyChange(e.target.value as any)}
              />
              <span className="text-xs">Org</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="privacy"
                value="public"
                checked={privacy === 'public'}
                onChange={(e) => onPrivacyChange(e.target.value as any)}
              />
              <span className="text-xs">Public</span>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button variant="ghost" size="sm">Save as draft</Button>
          <Button 
            onClick={onContinue}
            disabled={!canContinue}
            size="sm"
            className="flex-1"
          >
            Continue
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
