import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Trash2, ChevronRight, Eye, Shield, AlertCircle, RefreshCw, Download, Sparkles } from 'lucide-react';
import ScoutLayout from '../components/ScoutLayout';
import { scoutService } from '../services/api';
import { Button, Card, Badge, Skeleton } from '../components/ui';
import { staggerContainer, staggerItem } from '../motion/variants';

export default function Prospects() {
  const navigate = useNavigate();
  const [shortlist, setShortlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchShortlist();
  }, []);

  const fetchShortlist = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await scoutService.getShortlist();
      setShortlist(data || []);
    } catch (err) {
      setError("Failed to retrieve watchlist data. Satellite downlink connection failure.");
      console.error('Failed to retrieve intelligence shortlist:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (athleteId) => {
    try {
      await scoutService.removeShortlist(athleteId);
      setShortlist(prev => prev.filter(item => item.athleteId !== athleteId));
    } catch (err) {
      console.error('Target release failed:', err);
      alert('Failed to release target. Link status degraded.');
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
      console.error('Failed to export PDF:', err);
      alert('PDF generation failed. Re-attempting handshake.');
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
                ACTIVE WATCHLIST: {shortlist.length} ATHLETES SHORTLISTED
              </span>
            </div>
            <h1 className="font-display font-bold text-3xl md:text-4xl text-white tracking-wide uppercase m-0">
              PROSPECTS INTEL DOSSIER
            </h1>
          </div>

          {shortlist.length > 0 && (
            <Button
              variant="outline"
              size="md"
              onClick={handleExportPdf}
              loading={exporting}
              icon={Download}
              className="border-[#00ff88]/40 text-[#00ff88]"
            >
              Export Shortlist PDF
            </Button>
          )}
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
            <Button variant="danger" size="md" onClick={fetchShortlist} icon={RefreshCw}>
              Retry Downlink
            </Button>
          </Card>
        ) : shortlist.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {shortlist.map((item) => (
              <motion.div key={item.shortlistId} variants={staggerItem}>
                <Card variant="solid" className="flex flex-col justify-between h-full group hover:border-[#00ff88]/40">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <Badge variant="accent">{item.sport || 'Football'}</Badge>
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
                      View Intel
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <Card variant="glass" className="text-center p-16 border-white/5">
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 mx-auto mb-6">
              <Shield size={32} />
            </div>
            <h3 className="font-display font-bold text-2xl text-white uppercase tracking-wider mb-2">
              WATCHLIST EMPTY
            </h3>
            <p className="text-gray-400 text-sm max-w-md mx-auto mb-8">
              No athletes have been bookmarked to your priority watchlist. Browse the live Talent Feed and lock targets.
            </p>
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate('/scout/dashboard')}
              icon={Sparkles}
            >
              Explore Talent Feed
            </Button>
          </Card>
        )}
      </div>
    </ScoutLayout>
  );
}
