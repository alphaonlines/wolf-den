'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import VideoRoom from './VideoRoom';

interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string | null;
}

interface Server {
  id: string;
  name: string;
  iconUrl?: string;
  inviteCode?: string;
}

interface Channel {
  id: string;
  name: string;
  type: 'TEXT' | 'VOICE';
}

interface Message {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
    avatarUrl?: string;
  };
}

interface Props {
  user: User;
}

export default function HomePage({ user }: Props) {
  const router = useRouter();
  const [servers, setServers] = useState<Server[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedServer, setSelectedServer] = useState<Server | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [showCreateServer, setShowCreateServer] = useState(false);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [showCreateVoiceChannel, setShowCreateVoiceChannel] = useState(false);
  const [newServerName, setNewServerName] = useState('');
  const [newChannelName, setNewChannelName] = useState('');
  const [showJoinServer, setShowJoinServer] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [inCall, setInCall] = useState(false);
  const [callChannel, setCallChannel] = useState<Channel | null>(null);

  const fetchServers = async () => {
    const res = await fetch('/api/servers');
    if (res.ok) {
      const data = await res.json();
      setServers(data);
      if (data.length > 0 && !selectedServer) {
        setSelectedServer(data[0]);
      }
    }
  };

  const fetchChannels = async (serverId: string) => {
    const res = await fetch(`/api/servers/${serverId}/channels`);
    if (res.ok) {
      const data = await res.json();
      setChannels(data);
      if (data.length > 0) {
        const textChannel = data.find((c: Channel) => c.type === 'TEXT');
        setSelectedChannel(textChannel || data[0]);
      }
    }
  };

  const fetchMessages = async (channelId: string) => {
    const res = await fetch(`/api/channels/${channelId}/messages`);
    if (res.ok) {
      const data = await res.json();
      setMessages(data);
    }
  };

  useEffect(() => {
    fetchServers();
  }, []);

  useEffect(() => {
    if (selectedServer) {
      fetchChannels(selectedServer.id);
    }
  }, [selectedServer]);

  useEffect(() => {
    if (selectedChannel) {
      fetchMessages(selectedChannel.id);
    }
  }, [selectedChannel]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.refresh();
  };

  const handleCreateServer = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/servers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newServerName }),
    });
    if (res.ok) {
      setNewServerName('');
      setShowCreateServer(false);
      fetchServers();
    }
  };

  const handleJoinServer = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/servers/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inviteCode }),
    });
    if (res.ok) {
      setInviteCode('');
      setShowJoinServer(false);
      fetchServers();
    }
  };

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedServer) return;
    const res = await fetch(`/api/servers/${selectedServer.id}/channels`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newChannelName, type: 'TEXT' }),
    });
    if (res.ok) {
      setNewChannelName('');
      setShowCreateChannel(false);
      fetchChannels(selectedServer.id);
    }
  };

  const handleCreateVoiceChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedServer) return;
    const res = await fetch(`/api/servers/${selectedServer.id}/channels`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newChannelName, type: 'VOICE' }),
    });
    if (res.ok) {
      setNewChannelName('');
      setShowCreateVoiceChannel(false);
      fetchChannels(selectedServer.id);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChannel) return;
    
    const res = await fetch(`/api/channels/${selectedChannel.id}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: newMessage }),
    });
    
    if (res.ok) {
      setNewMessage('');
      fetchMessages(selectedChannel.id);
    }
  };

  const copyInviteLink = () => {
    if (selectedServer) {
      navigator.clipboard.writeText(`${window.location.origin}/invite/${selectedServer.inviteCode}`);
    }
  };

  return (
    <div className="flex h-screen bg-bg-dark">
      {/* Server Sidebar */}
      <div className="w-[72px] bg-bg-dark flex flex-col items-center py-3 gap-2">
        <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center text-white font-bold cursor-pointer hover:rounded-2xl transition-all group" title="Wolf Den Home">
          <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor">
            <path d="M12 2C9.243 2 7 4.243 7 7c0 1.857.806 3.528 2.053 4.643L9 14l1.5 1.5L12 14l1.5-1.5L15 11.643C16.194 10.528 17 8.857 17 7c0-2.757-2.243-5-5-5zm0 2c1.654 0 3 1.346 3 3s-1.346 3-3 3-3-1.346-3-3 1.346-3 3-3zm-6 9c-2.21 0-4 1.79-4 4v3h8v-3c0-2.21-1.79-4-4-4z"/>
            <path d="M19 8h-1.5L17 6.5C18.5 7.5 19.5 9 19.5 11c0 3.038-2.462 5.5-5.5 5.5H12c-.163 0-.323.015-.48.04C11.357 16.312 11.166 16.156 11 16h2c.5 0 .936.156 1.313.406.453-.523.687-1.209.687-1.906 0-2.034-1.377-3.716-3.188-4.072-.152-.03-.306-.056-.462-.078L10 10.5V12l1 1v4h2v-3.5c1.092.597 2.5 1.5 2.5 3.5 0 1.543-.771 2.892-1.933 3.647l.933.853C15.798 19.373 17 17.785 17 16c0-2.21-1.79-4-4-4z"/>
          </svg>
        </div>
        
        <div className="w-8 h-[2px] bg-border" />
        
        {servers.map((server) => (
          <div
            key={server.id}
            onClick={() => setSelectedServer(server)}
            className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-medium cursor-pointer hover:rounded-2xl transition-all ${
              selectedServer?.id === server.id ? 'bg-primary rounded-2xl' : 'bg-bg-secondary'
            }`}
          >
            {server.iconUrl ? (
              <img src={server.iconUrl} alt={server.name} className="w-full h-full object-cover rounded-full" />
            ) : (
              server.name.charAt(0).toUpperCase()
            )}
          </div>
        ))}
        
        <div
          onClick={() => setShowCreateServer(true)}
          className="w-12 h-12 rounded-full bg-bg-secondary flex items-center justify-center text-success cursor-pointer hover:rounded-2xl transition-all hover:bg-success hover:text-white"
        >
          +
        </div>
      </div>

      {/* Channel List */}
      <div className="w-60 bg-bg-secondary flex flex-col">
        <div className="h-12 px-4 flex items-center justify-between border-b border-border">
          <h2 className="font-semibold text-text-primary truncate">
            {selectedServer?.name || 'Select a server'}
          </h2>
          {selectedServer && (
            <button onClick={copyInviteLink} className="text-text-muted hover:text-text-primary text-sm">
              Invite
            </button>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto p-2">
          <div className="mb-4">
            <div className="flex items-center justify-between px-2 py-1 text-text-secondary text-xs font-semibold uppercase">
              <span>Text Channels</span>
              <button
                onClick={() => setShowCreateChannel(true)}
                className="hover:text-text-primary"
              >
                +
              </button>
            </div>
            
            {channels.filter(c => c.type === 'TEXT').map((channel) => (
              <div
                key={channel.id}
                onClick={() => setSelectedChannel(channel)}
                className={`px-2 py-1.5 rounded flex items-center gap-2 cursor-pointer ${
                  selectedChannel?.id === channel.id
                    ? 'bg-bg-tertiary text-text-primary'
                    : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                }`}
              >
                <span className="text-text-muted">#</span>
                {channel.name}
              </div>
            ))}
          </div>

          {/* Voice Channels */}
          <div className="mb-4">
            <div className="flex items-center justify-between px-2 py-1 text-text-secondary text-xs font-semibold uppercase">
              <span>Voice Channels</span>
              <button
                onClick={() => setShowCreateVoiceChannel(true)}
                className="hover:text-text-primary"
              >
                +
              </button>
            </div>
            
            {channels.filter(c => c.type === 'VOICE').map((channel) => (
              <div
                key={channel.id}
                className={`px-2 py-1.5 rounded flex items-center gap-2 cursor-pointer ${
                  selectedChannel?.id === channel.id
                    ? 'bg-bg-tertiary text-text-primary'
                    : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" />
                </svg>
                {channel.name}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setCallChannel(channel);
                    setInCall(true);
                  }}
                  className="ml-auto text-xs bg-success px-2 py-0.5 rounded hover:bg-green-600 text-white"
                >
                  Join
                </button>
              </div>
            ))}
          </div>
        </div>
        
        {/* User Panel */}
        <div className="h-14 px-2 flex items-center gap-2 bg-bg-dark">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-sm">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-text-primary truncate">{user.username}</div>
            <div className="text-xs text-success">Online</div>
          </div>
          <button onClick={handleLogout} className="text-text-muted hover:text-text-primary">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-bg-tertiary">
        {/* Channel Header */}
        <div className="h-12 px-4 flex items-center border-b border-border bg-bg-secondary">
          <span className="text-text-muted text-xl mr-2">#</span>
          <h3 className="font-semibold text-text-primary">
            {selectedChannel?.name || 'Select a channel'}
          </h3>
        </div>
        
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4">
          {messages.map((msg) => (
            <div key={msg.id} className="mb-4 group">
              <div className="flex gap-4 hover:bg-bg-secondary/50 -mx-4 px-4 py-1">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white flex-shrink-0">
                  {msg.user.username.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-text-primary">{msg.user.username}</span>
                    <span className="text-xs text-text-muted">
                      {new Date(msg.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-text-primary whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            </div>
          ))}
          
          {!selectedChannel && (
            <div className="flex items-center justify-center h-full text-text-muted">
              Select a channel to start chatting
            </div>
          )}
        </div>
        
        {/* Message Input */}
        <div className="p-4">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={selectedChannel ? `Message #${selectedChannel.name}` : 'Select a channel'}
              disabled={!selectedChannel}
              className="input flex-1"
            />
            <button type="submit" disabled={!selectedChannel} className="btn-primary">
              Send
            </button>
          </form>
        </div>
      </div>

      {/* Create Server Modal */}
      {showCreateServer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-bg-secondary p-6 rounded-lg w-96">
            <h3 className="text-lg font-semibold mb-4">Create Server</h3>
            <form onSubmit={handleCreateServer}>
              <input
                type="text"
                value={newServerName}
                onChange={(e) => setNewServerName(e.target.value)}
                placeholder="Server name"
                className="input mb-4"
                required
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowCreateServer(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join Server Modal */}
      {showJoinServer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-bg-secondary p-6 rounded-lg w-96">
            <h3 className="text-lg font-semibold mb-4">Join Server</h3>
            <form onSubmit={handleJoinServer}>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Invite code"
                className="input mb-4"
                required
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowJoinServer(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Join
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Channel Modal */}
      {showCreateChannel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-bg-secondary p-6 rounded-lg w-96">
            <h3 className="text-lg font-semibold mb-4">Create Text Channel</h3>
            <form onSubmit={handleCreateChannel}>
              <input
                type="text"
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="Channel name"
                className="input mb-4"
                required
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowCreateChannel(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Voice Channel Modal */}
      {showCreateVoiceChannel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-bg-secondary p-6 rounded-lg w-96">
            <h3 className="text-lg font-semibold mb-4">Create Voice Channel</h3>
            <form onSubmit={handleCreateVoiceChannel}>
              <input
                type="text"
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="Channel name"
                className="input mb-4"
                required
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowCreateVoiceChannel(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Video Call Modal */}
      {inCall && callChannel && (
        <VideoRoom
          roomName={`${callChannel.id}-${selectedServer?.id || 'dm'}`}
          userName={user.username}
          onLeave={() => {
            setInCall(false);
            setCallChannel(null);
          }}
        />
      )}
    </div>
  );
}
