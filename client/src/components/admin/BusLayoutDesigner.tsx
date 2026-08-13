import React, { useState } from 'react';
import { Save, Grid } from 'lucide-react';

export interface LayoutCell {
  row: number;
  col: number;
  type: 'SEAT' | 'AISLE' | 'DOOR' | 'DRIVER' | 'BLANK';
  seatNumber?: string;
  deck?: 'LOWER' | 'UPPER';
  seatType?: 'SEATER' | 'SLEEPER' | 'SEMI_SLEEPER';
  priceMultiplier?: number;
}

export interface BusLayoutTemplateData {
  layoutName: string;
  busType: 'SEATER' | 'SLEEPER' | 'AC_SEATER' | 'AC_SLEEPER' | 'LUXURY_MULTI_AXLE';
  hasUpperDeck: boolean;
  lowerRows: number;
  lowerCols: number;
  upperRows: number;
  upperCols: number;
  cells: LayoutCell[];
}

interface BusLayoutDesignerProps {
  initialData?: Partial<BusLayoutTemplateData>;
  onSaveLayout: (data: BusLayoutTemplateData) => void;
}

export const BusLayoutDesigner: React.FC<BusLayoutDesignerProps> = ({
  initialData,
  onSaveLayout,
}) => {
  const [layoutName, setLayoutName] = useState(initialData?.layoutName || '2x2 Luxury AC Seater');
  const [busType, setBusType] = useState<BusLayoutTemplateData['busType']>(
    initialData?.busType || 'AC_SEATER'
  );
  const [hasUpperDeck, setHasUpperDeck] = useState(initialData?.hasUpperDeck || false);
  const [lowerRows, setLowerRows] = useState(initialData?.lowerRows || 10);
  const [lowerCols, setLowerCols] = useState(initialData?.lowerCols || 5);
  const [upperRows, setUpperRows] = useState(initialData?.upperRows || 10);
  const [upperCols, setUpperCols] = useState(initialData?.upperCols || 5);

  const [activeDeck, setActiveDeck] = useState<'LOWER' | 'UPPER'>('LOWER');
  const [selectedTool, setSelectedTool] = useState<LayoutCell['type']>('SEAT');
  const [selectedSeatType] = useState<LayoutCell['seatType']>('SEATER');
  const [selectedPriceMultiplier] = useState<number>(1.0);

  const [cells, setCells] = useState<LayoutCell[]>(() => {
    if (initialData?.cells?.length) return initialData.cells;
    const initialCells: LayoutCell[] = [];
    let seatCounter = 1;
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 5; c++) {
        const isAisle = c === 2;
        initialCells.push({
          row: r,
          col: c,
          deck: 'LOWER',
          type: isAisle ? 'AISLE' : 'SEAT',
          seatNumber: isAisle ? undefined : `L${seatCounter++}`,
          seatType: 'SEATER',
          priceMultiplier: 1.0,
        });
      }
    }
    return initialCells;
  });

  const handleCellClick = (deck: 'LOWER' | 'UPPER', row: number, col: number) => {
    setCells((prev) => {
      const existingIdx = prev.findIndex((c) => (c.deck || 'LOWER') === deck && c.row === row && c.col === col);
      const updated = [...prev];

      if (existingIdx >= 0) {
        if (selectedTool === 'BLANK') {
          updated.splice(existingIdx, 1);
        } else {
          updated[existingIdx] = {
            row,
            col,
            deck,
            type: selectedTool,
            seatNumber: selectedTool === 'SEAT' ? updated[existingIdx].seatNumber || `${deck === 'LOWER' ? 'L' : 'U'}${row * 4 + col + 1}` : undefined,
            seatType: selectedTool === 'SEAT' ? selectedSeatType : undefined,
            priceMultiplier: selectedTool === 'SEAT' ? selectedPriceMultiplier : undefined,
          };
        }
      } else if (selectedTool !== 'BLANK') {
        updated.push({
          row,
          col,
          deck,
          type: selectedTool,
          seatNumber: selectedTool === 'SEAT' ? `${deck === 'LOWER' ? 'L' : 'U'}${row * 4 + col + 1}` : undefined,
          seatType: selectedTool === 'SEAT' ? selectedSeatType : undefined,
          priceMultiplier: selectedTool === 'SEAT' ? selectedPriceMultiplier : undefined,
        });
      }
      return updated;
    });
  };

  const handleSave = () => {
    onSaveLayout({
      layoutName,
      busType,
      hasUpperDeck,
      lowerRows,
      lowerCols,
      upperRows,
      upperCols,
      cells,
    });
  };

  const currentRows = activeDeck === 'LOWER' ? lowerRows : upperRows;
  const currentCols = activeDeck === 'LOWER' ? lowerCols : upperCols;

  return (
    <div className="glass-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Top Config Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Grid size={22} color="#3b82f6" /> 2D Bus Seat Layout Designer
          </h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: 2 }}>
            Build custom seat layouts, aisles, doors, sleeper berths, and pricing multipliers.
          </p>
        </div>

        <button onClick={handleSave} className="btn-primary" style={{ padding: '10px 20px' }}>
          <Save size={18} /> Save Layout Template
        </button>
      </div>

      {/* Grid Settings Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, background: 'var(--color-surface)', padding: 16, borderRadius: 12 }}>
        <div>
          <label style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>Template Name</label>
          <input
            type="text"
            className="input-field"
            value={layoutName}
            onChange={(e) => setLayoutName(e.target.value)}
          />
        </div>

        <div>
          <label style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>Bus Fleet Type</label>
          <select className="input-field" value={busType} onChange={(e: any) => setBusType(e.target.value)}>
            <option value="AC_SEATER">A/C Seater</option>
            <option value="AC_SLEEPER">A/C Sleeper</option>
            <option value="SLEEPER">Non-AC Sleeper</option>
            <option value="LUXURY_MULTI_AXLE">Luxury Multi-Axle Volvo</option>
            <option value="SEATER">Seater</option>
          </select>
        </div>

        <div>
          <label style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>Rows Count</label>
          <input
            type="number"
            className="input-field"
            min={3}
            max={20}
            value={activeDeck === 'LOWER' ? lowerRows : upperRows}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (activeDeck === 'LOWER') setLowerRows(val);
              else setUpperRows(val);
            }}
          />
        </div>

        <div>
          <label style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>Columns Count</label>
          <input
            type="number"
            className="input-field"
            min={3}
            max={8}
            value={activeDeck === 'LOWER' ? lowerCols : upperCols}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (activeDeck === 'LOWER') setLowerCols(val);
              else setUpperCols(val);
            }}
          />
        </div>

        <div>
          <label style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>Upper Deck</label>
          <button
            type="button"
            className="input-field"
            onClick={() => setHasUpperDeck(!hasUpperDeck)}
            style={{ background: hasUpperDeck ? 'rgba(59,130,246,0.2)' : 'transparent', color: hasUpperDeck ? '#3b82f6' : '#fff' }}
          >
            {hasUpperDeck ? 'Multi-Deck (Enabled)' : 'Single Deck'}
          </button>
        </div>
      </div>

      {/* Palette & Deck Switcher Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {hasUpperDeck && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setActiveDeck('LOWER')}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                background: activeDeck === 'LOWER' ? '#3b82f6' : 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
            >
              Lower Deck Canvas
            </button>
            <button
              onClick={() => setActiveDeck('UPPER')}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                background: activeDeck === 'UPPER' ? '#8b5cf6' : 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
            >
              Upper Deck Canvas
            </button>
          </div>
        )}

        {/* Tools Palette */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Palette Tool:</span>
          {(['SEAT', 'AISLE', 'DOOR', 'DRIVER', 'BLANK'] as LayoutCell['type'][]).map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTool(t)}
              style={{
                padding: '6px 12px',
                borderRadius: 6,
                background: selectedTool === t ? '#10b981' : 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.75rem',
                border: '1px solid rgba(255,255,255,0.15)',
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Canvas Interactive Container */}
      <div style={{ display: 'flex', justifyContent: 'center', padding: 24, background: '#0a0f1d', borderRadius: 16, border: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {Array.from({ length: currentRows }).map((_, r) => (
            <div key={r} style={{ display: 'flex', gap: 8 }}>
              {Array.from({ length: currentCols }).map((_, c) => {
                const cell = cells.find((item) => (item.deck || 'LOWER') === activeDeck && item.row === r && item.col === c);

                let cellBg = 'rgba(255,255,255,0.03)';
                let label = '';
                if (cell?.type === 'SEAT') {
                  cellBg = cell.seatType === 'SLEEPER' ? 'rgba(139, 92, 246, 0.3)' : 'rgba(59, 130, 246, 0.3)';
                  label = cell.seatNumber || 'S';
                } else if (cell?.type === 'AISLE') {
                  cellBg = 'rgba(255,255,255,0.05)';
                  label = ' aisle ';
                } else if (cell?.type === 'DOOR') {
                  cellBg = 'rgba(245, 158, 11, 0.2)';
                  label = 'DOOR';
                } else if (cell?.type === 'DRIVER') {
                  cellBg = 'rgba(239, 68, 68, 0.2)';
                  label = 'DRIVER';
                }

                return (
                  <div
                    key={c}
                    onClick={() => handleCellClick(activeDeck, r, c)}
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 8,
                      background: cellBg,
                      border: '1px solid rgba(255,255,255,0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: '#fff',
                      cursor: 'pointer',
                      userSelect: 'none',
                    }}
                  >
                    {label}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
