import React, { useState, ChangeEvent, FormEvent } from 'react';
import { Paperclip, X } from 'lucide-react';

interface Props {
  onSend: (text: string, file?: File) => void;
}

const ChatInput: React.FC<Props> = ({ onSend }) => {
  const [value, setValue] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim() && !file) return;
    onSend(value.trim(), file || undefined);
    setValue('');
    setFile(null);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t bg-white flex flex-col gap-2">
      {/* File preview */}
      {file && (
        <div className="flex items-center gap-2 bg-gray-100 p-2 rounded-lg relative">
          <div className="flex-1 text-sm text-gray-700 truncate">{file.name}</div>
          <button
            type="button"
            onClick={() => setFile(null)}
            className="text-gray-500 hover:text-red-600"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Input + Upload + Send */}
      <div className="flex items-center gap-3">
        <label className="cursor-pointer text-gray-500 hover:text-gray-700">
          <Paperclip size={20} className="inline-block" />
          <input
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt"
          />
        </label>

        <input
          type="text"
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Type a message..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />

        <button
          type="submit"
          className="bg-blue-900 hover:bg-blue-900 text-white px-4 py-2 text-sm rounded-lg transition"
        >
          Send
        </button>
      </div>
    </form>
  );
};

export default ChatInput;
