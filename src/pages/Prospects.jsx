import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Trash2, ChevronRight, Eye, Shield, AlertCircle, 
  RefreshCw, Download, Sparkles, MessageSquare, CheckCircle2, Clock, XCircle 
} from 'lucide-react';
import ScoutLayout from '../components/ScoutLayout';
import { scoutService, connectionService } from '../services/api';
import { Button, Card, Badge, Skeleton } from '../components/ui';
import { staggerContainer, staggerItem } from '../motion/variants';

export default function Prospects() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('connections'); // 'connections', 'watchlist'
  const [shortlist, setShortlist] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [shortRes, connRes] = await Promise.allSettled([
        scoutService.getShortlist(),
        connectionService.getMyConnections()
      ]);

      if (shortRes.status === 'fulfilled') {
        setShortlist(shortRes.value.data || []);
      }
      if (connRes.status === 'fulfilled') {
        setConnections(connRes.value.data || []);
      }
    } catch (err) {
      setError("Failed to retrieve intelligence dossier. Handshake connection degraded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRemove = async (athleteId) => {
    try {
      await scoutService.removeShortlist(athleteId);
      setShortlist(prev => prev.filter(item => item.athleteId !== athleteId));
    } catch (err) {
      alert('Failed to release target from watchlist.');
    }
  };

  const handleExportPdf = async () => {
    try {
      setExporting(true);
      const response = await scoutService.exportShortlistPdf();
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `scout_shortlist_dossier_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('PDF generation failed.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <ScoutLayout>
      <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
              <span className="text-[11px] font-mono text-[#00ff88] uppercase tracking-widest">
                TALENT PIPELINE // {connections.length} CONNECTIONS • {shortlist.length} WATCHLISTED
              </span>
            </div>
            <h1 className="font-display font-bold text-3xl md:text-4xl text-white tracking-wide uppercase m-0">
              PROSPECTS & CONNECTIONS
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {activeTab === 'watchlist' && shortlist.length > 0 && (
              <Button
                variant="outline"
                size="md"
                onClick={handleExportPdf}
                loading={exporting}
                icon={Download}
                className="border-[#00ff88]/40 text-[#00ff88]"
              >
                Export PDF
              </Button>
            )}
          </div>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('connections')}
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: '20px',
              border: activeTab === 'connections' ? '1px solid #00ff88' : '1px solid rgba(255,255,255,0.1)',
              background: activeTab === 'connections' ? 'rgba(0,255,136,0.12)' : 'transparent',
              color: activeTab === 'connections' ? '#00ff88' : '#aaa',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem'
            }}
          >
            Connection Requests ({connections.length})
          </button>
          <button
            onClick={() => setActiveTab('watchlist')}
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: '20px',
              border: activeTab === 'watchlist' ? '1px solid #00ff88' : '1px solid rgba(255,255,255,0.1)',
              background: activeTab === 'watchlist' ? 'rgba(0,255,136,0.12)' : 'transparent',
              color: activeTab === 'watchlist' ? '#00ff88' : '#aaa',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem'
            }}
          >
            Saved Watchlist ({shortlist.length})
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton type="card" count={3} />
          </div>
        ) : error ? (
          <Card variant="solid" className="text-center p-12 border-red-500/30">
            <AlertCircle size={44} className="text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">TELEMETRY SYNC EXCEPTION</h3>
            <p className="text-gray-400 text-sm max-w-md mx-auto mb-6">{error}</p>
            <Button variant="danger" size="md" onClick={fetchData} icon={RefreshCw}>
              Retry
            </Button>
          </Card>
        ) : activeTab === 'connections' ? (
          connections.length === 0 ? (
            <Card variant="solid" className="text-center p-16 border-dashed border-white/10">
              <Users size={48} className="text-white/20 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-white mb-1">NO CONNECTION REQUESTS SENT</h3>
              <p className="text-gray-400 text-sm max-w-md mx-auto mb-6">
                Explore emerging talent on the Prospect Map and send connection requests to begin direct messaging with athletes.
              </p>
              <Button variant="primary" size="md" onClick={() => navigate('/scout/dashboard')}>
                Discover Athletes
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {connections.map((c) => (
                <Card key={c.id} variant="solid" className="flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        {c.status === 'ACCEPTED' ? (
                          <span className="flex items-center gap-1 text-xs font-semibold text-[#00ff88] bg-[#00ff88]/10 px-2.5 py-1 rounded-full border border-[#00ff88]/30">
                            <CheckCircle2 size={13} /> ACCEPTED
                          </span>
                        ) : c.status === 'PENDING' ? (
                          <span className="flex items-center gap-1 text-xs font-semibold text-yellow-400 bg-yellow-400/10 px-2.5 py-1 rounded-full border border-yellow-400/30">
                            <Clock size={13} /> PENDING
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-semibold text-red-400 bg-red-400/10 px-2.5 py-1 rounded-full border border-red-400/30">
                            <XCircle size={13} /> DECLINED
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-gray-500">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-xl text-white tracking-wide uppercase m-0">
                      {c.athleteName}
                    </h3>
                    <p className="text-xs text-[#00ff88] mt-0.5 mb-3">
                      @{c.athleteUsername || 'athlete'}
                    </p>

                    {c.notes && (
                      <p className="text-xs text-gray-400 italic bg-white/5 p-3 rounded-lg border border-white/5">
                        "{c.notes}"
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-white/5 mt-4 flex items-center gap-3">
                    {c.status === 'ACCEPTED' && c.conversationId ? (
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full"
                        onClick={() => navigate(`/scout/messages?conversationId=${c.conversationId}`)}
                        icon={MessageSquare}
                      >
                        Direct Message
                      </Button>
                    ) : (
                      <span className="text-xs text-white/40 italic">
                        {c.status === 'PENDING' ? 'Awaiting athlete acceptance' : 'Connection closed'}
                      </span>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )
        ) : shortlist.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {shortlist.map((item) => (
              <motion.div key={item.shortlistId} variants={staggerItem}>
                <Card variant="solid" className="flex flex-col justify-between h-full group hover:border-[#00ff88]/40 p-6">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <Badge variant="accent">{item.sport || 'Athlete'}</Badge>
                      <span className="text-[11px] font-mono text-gray-500">ID: GR-{item.athleteId}</span>
                    </div>

                    <h3 className="font-display font-bold text-2xl text-white tracking-wide uppercase group-hover:text-[#00ff88] transition-colors m-0">
                      {item.athleteName}
                    </h3>
                    <p className="text-sm text-gray-400 mt-1 mb-6">
                      {item.city || 'India'} • {item.state || 'National Grid'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/5">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleRemove(item.athleteId)}
                      icon={Trash2}
                    >
                      Release
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/scout/athlete/${item.athleteId}`)}
                      icon={Eye}
                    >
                      View Dossier
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <Card variant="solid" className="text-center p-16 border-dashed border-white/10">
            <Users size={48} className="text-white/20 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">NO ATHLETES IN WATCHLIST</h3>
            <p className="text-gray-400 text-sm max-w-md mx-auto mb-6">
              Add promising athletes to your private watchlist from the Discovery feed or Prospect Map.
            </p>
            <Button variant="primary" size="md" onClick={() => navigate('/scout/dashboard')}>
              Browse Athletes
            </Button>
          </Card>
        )}
      </div>
    </ScoutLayout>
  );
}
