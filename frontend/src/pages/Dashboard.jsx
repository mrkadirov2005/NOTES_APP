import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api.js';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardHeader } from '../components/ui/card.jsx';
import { Avatar } from '../components/ui/avatar.jsx';
import { clearToken } from '../lib/auth.js';

export default function Dashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notes'],
    queryFn: async () => (await api.get('/api/notes')).data
  });

  const createMutation = useMutation({
    mutationFn: async () => (await api.post('/api/notes', { title: 'New note', content: '' })).data.note,
    onSuccess: (note) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      navigate(`/notes/${note.id}`);
    }
  });

  const handleLogout = () => {
    clearToken();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Shared notes</h1>
            <p className="text-sm text-muted">Create, edit, and collaborate live.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="soft" onClick={handleLogout}>
              Sign out
            </Button>
            <Button onClick={() => createMutation.mutate()}>New note</Button>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-[2fr_1fr]">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Your documents</h2>
                <span className="text-xs text-muted">{data?.notes?.length || 0} notes</span>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-sm text-muted">Loading notes...</p>
              ) : (
                <div className="grid gap-4">
                  {data?.notes?.map((note) => (
                    <button
                      key={note.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                      onClick={() => navigate(`/notes/${note.id}`)}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">{note.title}</h3>
                        <span className="text-xs text-muted">Updated</span>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm text-muted">
                        {note.content || 'Start writing your ideas here.'}
                      </p>
                    </button>
                  ))}
                  {!data?.notes?.length && <p className="text-sm text-muted">No notes yet. Create your first one.</p>}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Team presence</h2>
              <p className="text-sm text-muted">Invite collaborators and edit together.</p>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Avatar fallback="EA" />
                <Avatar fallback="JS" />
                <Avatar fallback="AL" />
                <span className="text-sm text-muted">+3 online</span>
              </div>
              <div className="mt-6 rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-muted">
                Share notes to see live cursor positions and editing highlights.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
