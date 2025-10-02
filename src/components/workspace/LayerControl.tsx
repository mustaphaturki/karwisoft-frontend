import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Folder, Globe, FileText, Flag, Circle, CircleDot, Layers, Compass,
  LocateFixed, Target, Eye, Star, Heart, Home, Camera, Bolt, Bell, Database
} from 'lucide-react';

interface Layer {
  id: string;
  label: string;
  icon: string;
  color: string;
  visible: boolean;
}

interface LayerGroup {
  title: string;
  layers: Layer[];
}

interface LayerControlProps {
  groups: LayerGroup[];
  onToggleLayer: (layerId: string, visible: boolean) => void;
}

const iconComponents = [
  { id: 'pin', label: 'Marqueur', Icon: MapPin },
  { id: 'folder', label: 'Dossier', Icon: Folder },
  { id: 'globe', label: 'Globe', Icon: Globe },
  { id: 'file', label: 'Fichier', Icon: FileText },
  { id: 'flag', label: 'Drapeau', Icon: Flag },
  { id: 'circle', label: 'Cercle plein', Icon: Circle },
  { id: 'dot', label: 'Cercle point', Icon: CircleDot },
  { id: 'layers', label: 'Couches', Icon: Layers },
  { id: 'compass', label: 'Boussole', Icon: Compass },
  { id: 'locate', label: 'Localisation', Icon: LocateFixed },
  { id: 'target', label: 'Cible', Icon: Target },
  { id: 'eye', label: 'Vue', Icon: Eye },
  { id: 'star', label: 'Étoile', Icon: Star },
  { id: 'heart', label: 'Favori', Icon: Heart },
  { id: 'home', label: 'Maison', Icon: Home },
  { id: 'camera', label: 'Caméra', Icon: Camera },
  { id: 'bolt', label: 'Énergie', Icon: Bolt },
  { id: 'bell', label: 'Notification', Icon: Bell },
  { id: 'database', label: 'Base de données', Icon: Database }
];

const getIconById = (id: string, color: string = 'text-gray-700') => {
  const found = iconComponents.find((item) => item.id === id);
  return found ? <found.Icon size={18} className={`inline-block ${color}`} /> : null;
};

const LayerControl: React.FC<LayerControlProps> = ({ groups: initialGroups, onToggleLayer }) => {
  const [groups, setGroups] = useState<LayerGroup[]>(initialGroups);
  const [newGroupTitle, setNewGroupTitle] = useState('');
  const [newLayerLabel, setNewLayerLabel] = useState('');
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number | null>(null);
  const [selectedIcon, setSelectedIcon] = useState<string>('pin');
  const [selectedColor, setSelectedColor] = useState<string>('text-blue-600');
  const [defaultVisible, setDefaultVisible] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showGroupPopup, setShowGroupPopup] = useState(false);
  const [showLayerPopup, setShowLayerPopup] = useState(false);
  const [editingGroupIndex, setEditingGroupIndex] = useState<number | null>(null);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);

  const iconPickerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  const colorOptions = [
    { text: 'text-blue-600', bg: 'bg-blue-600', name: 'Bleu' },
    { text: 'text-red-600', bg: 'bg-red-600', name: 'Rouge' },
    { text: 'text-green-600', bg: 'bg-green-600', name: 'Vert' },
    { text: 'text-yellow-500', bg: 'bg-yellow-500', name: 'Jaune' },
    { text: 'text-purple-600', bg: 'bg-purple-600', name: 'Violet' },
    { text: 'text-pink-500', bg: 'bg-pink-500', name: 'Rose' },
    { text: 'text-gray-700', bg: 'bg-gray-700', name: 'Gris' },
    { text: 'text-orange-500', bg: 'bg-orange-500', name: 'Orange' }
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (iconPickerRef.current && !iconPickerRef.current.contains(event.target as Node)) {
        setShowIconPicker(false);
      }
      if (popupRef.current && !popupRef.current.contains(event.target as Node) &&
        !(event.target as HTMLElement).closest('.popup-trigger')) {
        setShowGroupPopup(false);
        setShowLayerPopup(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddGroup = () => {
    if (!newGroupTitle.trim()) return;
    const titleWithIcon = newGroupTitle.startsWith('📂') ? newGroupTitle : `📂 ${newGroupTitle}`;
    
    if (editingGroupIndex !== null) {
      // Mise à jour du groupe existant
      const updatedGroups = [...groups];
      updatedGroups[editingGroupIndex].title = titleWithIcon;
      setGroups(updatedGroups);
      setEditingGroupIndex(null);
    } else {
      // Création d'un nouveau groupe
      setGroups(prev => [...prev, { title: titleWithIcon, layers: [] }]);
    }
    
    setNewGroupTitle('');
    setShowGroupPopup(false);
  };

  const handleAddLayer = () => {
    if (selectedGroupIndex === null || !newLayerLabel.trim()) return;
    
    if (editingLayerId) {
      // Mise à jour de la couche existante
      const updatedGroups = [...groups];
      const layerIndex = updatedGroups[selectedGroupIndex].layers.findIndex(l => l.id === editingLayerId);
      if (layerIndex !== -1) {
        updatedGroups[selectedGroupIndex].layers[layerIndex] = {
          ...updatedGroups[selectedGroupIndex].layers[layerIndex],
          label: newLayerLabel,
          icon: selectedIcon,
          color: selectedColor
        };
        setGroups(updatedGroups);
      }
      setEditingLayerId(null);
    } else {
      // Création d'une nouvelle couche
      const newLayer: Layer = {
        id: `${Date.now()}`,
        label: newLayerLabel,
        icon: selectedIcon,
        color: selectedColor,
        visible: defaultVisible
      };
      const updatedGroups = [...groups];
      updatedGroups[selectedGroupIndex].layers.push(newLayer);
      setGroups(updatedGroups);
      onToggleLayer(newLayer.id, defaultVisible);
    }
    
    setNewLayerLabel('');
    setSelectedGroupIndex(null);
    setSelectedIcon('pin');
    setSelectedColor('text-blue-600');
    setDefaultVisible(false);
    setShowLayerPopup(false);
  };

  const handleEditGroup = (index: number) => {
    setEditingGroupIndex(index);
    setNewGroupTitle(groups[index].title.replace(/^📂\s*/, ''));
    setShowGroupPopup(true);
  };

  const handleEditLayer = (groupId: number, layerId: string) => {
    const layer = groups[groupId].layers.find(l => l.id === layerId);
    if (!layer) return;
    
    setEditingLayerId(layerId);
    setSelectedGroupIndex(groupId);
    setNewLayerLabel(layer.label);
    setSelectedIcon(layer.icon);
    setSelectedColor(layer.color);
    setShowLayerPopup(true);
  };

  return (
    <div className="absolute bottom-4 left-4 z-[1000] w-80 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-2xl text-sm border border-gray-300 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-semibold text-gray-800 flex items-center gap-2">
          <span className="text-lg">📚</span>
          <span>Couches de données</span>
        </h3>
        <div className="flex gap-2">
          <button onClick={() => {
            setEditingGroupIndex(null);
            setShowGroupPopup(true);
          }} className="popup-trigger p-1.5 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200">
            ➕
          </button>
          <button onClick={() => {
            setEditingLayerId(null);
            setShowLayerPopup(true);
          }} className="popup-trigger p-1.5 rounded-full bg-green-100 text-green-600 hover:bg-green-200">
            🆕
          </button>
        </div>
      </div>

      <div className="max-h-64 overflow-y-auto pr-2 space-y-3 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
        {groups.map((group, idx) => (
          <details key={idx} open className="space-y-2 group">
            <summary className="cursor-pointer font-medium text-blue-800 flex items-center justify-between list-none">
              <div className="flex items-center gap-1">
                <span className="hover:text-blue-600">{group.title}</span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditGroup(idx);
                  }}
                  className="text-gray-400 hover:text-blue-600 p-1"
                  title="Modifier le nom du calque"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              </div>
              <span className="text-xs text-gray-500 opacity-70 group-hover:opacity-100">
                {group.layers.length} couche{group.layers.length !== 1 ? 's' : ''}
              </span>
            </summary>
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2 mt-1">
              {group.layers.length > 0 ? (
                group.layers.map(({ id, label, icon, color, visible }) => (
                  <motion.label key={id} className="flex items-center justify-between bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg cursor-pointer">
                    <div className="flex items-center gap-2">
                      {getIconById(icon, color)}
                      <span className="text-gray-700">{label}</span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditLayer(idx, id);
                        }}
                        className="text-gray-400 hover:text-blue-600 p-1 ml-1"
                        title="Modifier le nom de la couche"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={visible} 
                      onChange={(e) => {
                        const updatedGroups = [...groups];
                        const layerIndex = updatedGroups[idx].layers.findIndex(l => l.id === id);
                        updatedGroups[idx].layers[layerIndex].visible = e.target.checked;
                        setGroups(updatedGroups);
                        onToggleLayer(id, e.target.checked);
                      }} 
                      className="accent-blue-600 scale-110" 
                    />
                  </motion.label>
                ))
              ) : (
                <div className="text-gray-400 text-xs italic px-3 py-1.5">Aucune couche dans ce calque</div>
              )}
            </motion.div>
          </details>
        ))}
      </div>

      <AnimatePresence>
        {showLayerPopup && (
          <motion.div className="fixed inset-0 flex items-center justify-center z-[1001]">
            <motion.div ref={popupRef} className="bg-white rounded-xl p-5 w-96 shadow-xl pb-6">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-semibold text-lg">
                  {editingLayerId ? 'Modifier la couche' : 'Nouvelle couche'}
                </h4>
                <button onClick={() => setShowLayerPopup(false)} className="text-blue-900 hover:text-gray-700">✕</button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Calque</label>
                  <select 
                    value={selectedGroupIndex ?? ''} 
                    onChange={(e) => setSelectedGroupIndex(e.target.value ? parseInt(e.target.value) : null)} 
                    className="w-full border rounded-lg px-3 py-2"
                    disabled={!!editingLayerId}
                  >
                    <option value="">Sélectionner un calque</option>
                    {groups.map((group, idx) => (
                      <option key={idx} value={idx}>{group.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Nom de la couche</label>
                  <input 
                    type="text" 
                    className="w-full border rounded-lg px-3 py-2" 
                    value={newLayerLabel} 
                    onChange={(e) => setNewLayerLabel(e.target.value)} 
                    placeholder="Entrez le nom de la couche"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Icône</label>
                  <div className="relative" ref={iconPickerRef}>
                    <button 
                      onClick={() => setShowIconPicker(!showIconPicker)} 
                      className="w-full border rounded-lg px-3 py-2 flex items-center justify-between hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-2">
                        {getIconById(selectedIcon, selectedColor)}
                        <span>
                          {iconComponents.find(icon => icon.id === selectedIcon)?.label || 'Sélectionner'}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">{showIconPicker ? '▲' : '▼'}</span>
                    </button>
                    <AnimatePresence>
                      {showIconPicker && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute bottom-full mb-2 z-[1002] bg-white border rounded-lg p-4 shadow-lg w-[22rem] max-h-96 overflow-y-auto"
                        >
                          <div className="grid grid-cols-5 gap-3">
                            {iconComponents.map(({ id, label, Icon }) => (
                              <button 
                                key={id} 
                                onClick={() => setSelectedIcon(id)} 
                                className={`p-2 rounded-lg flex flex-col items-center ${selectedIcon === id ? 'bg-blue-50 ring-1 ring-blue-300' : 'hover:bg-gray-50'}`}
                                title={label}
                              >
                                <span className="rounded-full p-1 bg-white shadow-sm mb-1">
                                  <Icon size={20} className={selectedColor} />
                                </span>
                                <span className="text-xs text-gray-600 truncate w-full text-center">{label}</span>
                              </button>
                            ))}
                          </div>
                          <div className="mt-4">
                            <label className="block text-sm text-gray-700 mb-2">Couleur</label>
                            <div className="grid grid-cols-4 gap-2">
                              {colorOptions.map((color) => (
                                <button 
                                  key={color.text} 
                                  onClick={() => setSelectedColor(color.text)} 
                                  className={`w-6 h-6 rounded-full ${color.bg} border-2 ${selectedColor === color.text ? 'ring-2 ring-offset-2 ring-gray-400 border-white' : 'border-transparent'}`}
                                  title={color.name}
                                />
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button 
                  onClick={() => setShowLayerPopup(false)} 
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Annuler
                </button>
                <button 
                  onClick={handleAddLayer} 
                  disabled={selectedGroupIndex === null || !newLayerLabel.trim()} 
                  className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingLayerId ? 'Modifier' : 'Ajouter'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showGroupPopup && (
          <motion.div className="fixed inset-0 flex items-center justify-center z-[1001]">
            <motion.div 
              ref={popupRef}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl p-5 w-96 shadow-xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-semibold text-lg">
                  {editingGroupIndex !== null ? 'Modifier le calque' : 'Nouveau calque'}
                </h4>
                <button onClick={() => setShowGroupPopup(false)} className="text-gray-500 hover:text-gray-700">✕</button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Nom du calque</label>
                  <input 
                    type="text" 
                    className="w-full border rounded-lg px-3 py-2" 
                    value={newGroupTitle} 
                    onChange={(e) => setNewGroupTitle(e.target.value)}
                    placeholder="Entrez le nom du calque"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button 
                  onClick={() => setShowGroupPopup(false)} 
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Annuler
                </button>
                <button 
                  onClick={handleAddGroup} 
                  disabled={!newGroupTitle.trim()} 
                  className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingGroupIndex !== null ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LayerControl;