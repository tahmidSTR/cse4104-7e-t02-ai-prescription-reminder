import { createContext, useContext, useState } from 'react';

// Holds the data of the "scan -> check -> confirm" flow and the unsaved dose-time edits.
const FlowCtx = createContext(null);
export const useFlow = () => useContext(FlowCtx);

const empty = { file: null, previewUrl: '', blob: null, prescriptionId: null, condition: '', items: [], result: null };

export function FlowProvider({ children }) {
  const [flow, setFlow] = useState(empty);
  const [timesDraft, setTimesDraft] = useState(null);

  const patch = (p) => setFlow((f) => ({ ...f, ...p }));
  const reset = () => {
    if (flow.previewUrl) URL.revokeObjectURL(flow.previewUrl);
    setFlow(empty);
  };
  const setPhoto = (file) => {
    if (flow.previewUrl) URL.revokeObjectURL(flow.previewUrl);
    setFlow({ ...empty, file, previewUrl: URL.createObjectURL(file) });
  };
  const saveItem = (item) => setFlow((f) => {
    const exists = f.items.some((i) => i.id === item.id);
    return { ...f, items: exists ? f.items.map((i) => (i.id === item.id ? item : i)) : [...f.items, item] };
  });
  const removeItem = (id) => setFlow((f) => ({ ...f, items: f.items.filter((i) => i.id !== id) }));

  return (
    <FlowCtx.Provider value={{ flow, patch, reset, setPhoto, saveItem, removeItem, timesDraft, setTimesDraft }}>
      {children}
    </FlowCtx.Provider>
  );
}
