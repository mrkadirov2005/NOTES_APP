import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api.js';
import { createSocket } from '../lib/socket.js';
import { Button } from '../components/ui/button.jsx';
import { Card } from '../components/ui/card.jsx';
import { Input } from '../components/ui/input.jsx';
import { Badge } from '../components/ui/badge.jsx';
import { Avatar } from '../components/ui/avatar.jsx';

export default function NoteEditor() {
  const { noteId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const socketRef = useRef(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [shareEmail, setShareEmail] = useState('');
  const [status, setStatus] = useState('All changes saved');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [commentBody, setCommentBody] = useState('');
  const [versionsOpen, setVersionsOpen] = useState(false);
  const remoteUpdateRef = useRef(false);
  const debounceRef = useRef(null);

  const { data: noteData } = useQuery({
    queryKey: ['note', noteId],
    queryFn: async () => (await api.get(`/api/notes/${noteId}`)).data,
    enabled: !!noteId
  });

  const { data: commentsData } = useQuery({
    queryKey: ['comments', noteId],
    queryFn: async () => (await api.get(`/api/notes/${noteId}/comments`)).data,
    enabled: !!noteId
  });

  const { data: versionsData } = useQuery({
    queryKey: ['versions', noteId],
    queryFn: async () => (await api.get(`/api/notes/${noteId}/versions`)).data,
    enabled: !!noteId
  });

  useEffect(() => {
    if (noteData?.note) {
      setTitle(noteData.note.title);
      setContent(noteData.note.content);
    }
  }, [noteData]);

  const updateMutation = useMutation({
    mutationFn: async ({ titleValue, contentValue }) =>
      (await api.put(`/api/notes/${noteId}`, { title: titleValue, content: contentValue })).data.note,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      setStatus('All changes saved');
    }
  });

  const commentMutation = useMutation({
    mutationFn: async () => (await api.post(`/api/notes/${noteId}/comments`, { body: commentBody })).data.comment,
    onSuccess: (comment) => {
      setCommentBody('');
      queryClient.invalidateQueries({ queryKey: ['comments', noteId] });
      socketRef.current?.emit('comment_add', { noteId, comment });
    }
  });

  const shareMutation = useMutation({
    mutationFn: async () => (await api.post(`/api/notes/${noteId}/share`, { email: shareEmail })).data,
    onSuccess: () => {
      setShareEmail('');
      setStatus('Collaborator added');
      setTimeout(() => setStatus('All changes saved'), 1500);
    }
  });

  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;
    socket.emit('join_note', { noteId });

    socket.on('note_update', (payload) => {
      if (payload.noteId !== noteId) return;
      remoteUpdateRef.current = true;
      setTitle(payload.title ?? title);
      setContent(payload.content ?? content);
      setStatus(`Updated by ${payload.user?.name || 'collaborator'}`);
      setTimeout(() => setStatus('All changes saved'), 1200);
    });

    socket.on('cursor_update', () => {});

    socket.on('presence_update', ({ users }) => {
      setOnlineUsers(users || []);
    });

    socket.on('comment_add', () => {
      queryClient.invalidateQueries({ queryKey: ['comments', noteId] });
    });

    return () => {
      socket.disconnect();
    };
  }, [noteId, queryClient]);

  const debouncedSave = (nextTitle, nextContent) => {
    setStatus('Saving...');
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      updateMutation.mutate({ titleValue: nextTitle, contentValue: nextContent });
      socketRef.current?.emit('note_update', { noteId, title: nextTitle, content: nextContent });
    }, 600);
  };

  const onTitleChange = (event) => {
    const nextTitle = event.target.value;
    setTitle(nextTitle);
    if (remoteUpdateRef.current) {
      remoteUpdateRef.current = false;
      return;
    }
    debouncedSave(nextTitle, content);
  };

  const onContentChange = (event) => {
    const nextContent = event.target.value;
    setContent(nextContent);
    if (remoteUpdateRef.current) {
      remoteUpdateRef.current = false;
      return;
    }
    debouncedSave(title, nextContent);
  };

  const avatars = useMemo(() => onlineUsers.slice(0, 3), [onlineUsers]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white/70 px-6 py-4 shadow-soft backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand text-white shadow-soft">
              N
            </div>
            <div>
              <h1 className="text-lg font-semibold">Real-time Collaborative Notes App</h1>
              <p className="text-xs text-muted">{status}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 shadow-sm">
              {avatars.map((user) => (
                <Avatar key={user.id} fallback={user.name?.slice(0, 2).toUpperCase()} className="h-8 w-8" />
              ))}
              <span className="text-xs text-muted">{onlineUsers.length} online</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => setVersionsOpen((prev) => !prev)}>
              History
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/notes')}>
              Back
            </Button>
          </div>
        </header>

        <main className="mt-6 grid flex-1 gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="neutral">Normal Text</Badge>
                <Button variant="ghost" size="sm">B</Button>
                <Button variant="ghost" size="sm">I</Button>
                <Button variant="ghost" size="sm">U</Button>
                <Button variant="ghost" size="sm">•</Button>
              </div>
              <div className="mt-6 space-y-4">
                <Input value={title} onChange={onTitleChange} placeholder="Note title" />
                <textarea
                  className="min-h-[360px] w-full rounded-2xl border border-slate-200 bg-white p-4 text-sm text-ink shadow-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                  value={content}
                  onChange={onContentChange}
                  placeholder="Start writing your collaborative note..."
                />
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Share this note</h3>
                <Badge variant="blue">Live</Badge>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Input
                  value={shareEmail}
                  onChange={(event) => setShareEmail(event.target.value)}
                  placeholder="Invite collaborator by email"
                />
                <Button
                  onClick={() => shareMutation.mutate()}
                  disabled={!shareEmail || shareMutation.isLoading}
                >
                  Share
                </Button>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Comments</h3>
                <Button variant="ghost" size="sm">+</Button>
              </div>
              <div className="mt-4 space-y-3">
                {commentsData?.comments?.map((comment) => (
                  <div key={comment.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-sm">
                    <p className="font-semibold">{comment.userId?.slice(0, 6)}</p>
                    <p className="text-muted">{comment.body}</p>
                    <div className="mt-2 flex justify-end">
                      {comment.resolved ? (
                        <Badge variant="green">Resolved</Badge>
                      ) : (
                        <Badge variant="pink">Open</Badge>
                      )}
                    </div>
                  </div>
                ))}
                {!commentsData?.comments?.length && (
                  <p className="text-sm text-muted">No comments yet.</p>
                )}
              </div>
              <div className="mt-4 flex gap-2">
                <Input
                  value={commentBody}
                  onChange={(event) => setCommentBody(event.target.value)}
                  placeholder="Add a comment"
                />
                <Button onClick={() => commentMutation.mutate()} disabled={!commentBody}>
                  Send
                </Button>
              </div>
            </Card>

            {versionsOpen && (
              <Card className="p-5">
                <h3 className="text-sm font-semibold">Recent versions</h3>
                <div className="mt-4 space-y-3 text-sm text-muted">
                  {versionsData?.versions?.map((version) => (
                    <div key={version.id} className="rounded-2xl border border-slate-100 bg-white p-3">
                      <p className="font-semibold">{new Date(version.createdAt).toLocaleString()}</p>
                      <p className="line-clamp-2">{version.content?.slice(0, 120) || 'No content'}</p>
                    </div>
                  ))}
                  {!versionsData?.versions?.length && <p>No versions yet.</p>}
                </div>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
