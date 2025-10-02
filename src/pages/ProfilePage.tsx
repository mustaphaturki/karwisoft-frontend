import React, { useState, useEffect, useRef } from "react";
import Topbar from "../components/Topbar";
import { User, Mail, Lock, Edit2, Save, ImageIcon } from "lucide-react";
import { Utilisateur } from "../types/Utilisateur";
import api from "../services/axios";
import { useNavigate } from "react-router-dom";

const ProfilePage: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [user, setUser] = useState<Utilisateur | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: ""
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await api.get("/v1/users/me");
        const data = response.data;
        setUser({
          id: data.id,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          role: data.role,
          imagePath: data.imagePath || "",
        });
        setFormData({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: ""
        });
       if (data.imagePath) {
      setImagePreview(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/v1/users/images/${data.imagePath}`);
    }
      } catch (err: any) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          navigate("/login");
        } else {
          console.error("Failed to fetch user data:", err);
          setError("Échec du chargement des données utilisateur");
        }
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("La taille de l'image ne doit pas dépasser 5MB");
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        return;
      }

      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError(null);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditToggle = async () => {
    if (!user) return;

    if (isEditing) {
      setIsLoading(true);
      setError(null);

      try {
        // 1. Update user information
        const updatePayload: UserUpdateRequest = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          ...(formData.password && { password: formData.password })
        };

      await api.put(`/v1/users/me`, updatePayload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}` // Ajout explicite
        }
      });

            if (imageFile) {
        const imageFormData = new FormData(); // ✅ nom unique

        imageFormData.append("file", imageFile);

        await api.post(`/v1/users/${user.id}/upload-image`, imageFormData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });


          // Refresh user data
          const response = await api.get("/v1/users/me");
          const updatedUser = response.data;
         
        }

        // Update local user state
        setUser(prev => prev ? {
          ...prev,
          prenom: formData.firstName,
          nom: formData.lastName,
          email: formData.email
        } : null);

        setIsEditing(false);
        alert("Profil mis à jour avec succès");
      } catch (err: any) {
        console.error("Update error:", err);
        if (err.response?.status === 403) {
          setError("Accès refusé - Veuillez vous reconnecter");
          navigate("/login");
        } else {
          setError(err.response?.data?.message || "Erreur lors de la mise à jour");
        }
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsEditing(true);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen w-full bg-gray-100 overflow-x-hidden">
        <Topbar />
        <div className="pt-24 px-5 grid place-items-center">
          <div className="text-center">Chargement en cours...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gray-100 overflow-x-hidden">
      <Topbar />
      <div className="pt-24 px-5 grid grid-cols-1 lg:grid-cols-[1fr_minmax(280px,_1024px)_1fr]">
        <div className="lg:col-start-2 max-w-full">
          <div className="bg-white w-full rounded-2xl shadow-md p-6 md:p-10 overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-blue-900">Mon Profil</h2>
              <button
                onClick={handleEditToggle}
                disabled={isLoading}
                className="flex items-center gap-2 text-white bg-blue-900 px-4 py-2 rounded-md hover:bg-blue-700 transition disabled:opacity-50"
              >
                {isLoading ? (
                  "Chargement..."
                ) : (
                  <>
                    {isEditing ? <Save size={18} /> : <Edit2 size={18} />}
                    {isEditing ? "Sauvegarder" : "Modifier"}
                  </>
                )}
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
                {error}
              </div>
            )}

            <div className="flex justify-center mb-6 relative">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Profil"
                  className="w-32 h-32 rounded-full border-4 border-blue-200 object-cover shadow"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-4xl border-4 border-blue-200 shadow">
                  <User size={40} />
                </div>
              )}
              {isEditing && (
                <>
                  <button
                    onClick={triggerFileInput}
                    className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow cursor-pointer hover:bg-gray-100"
                  >
                    <ImageIcon size={18} />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </>
              )}
            </div>

            <SectionTitle title="🎓 Identité" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <ProfileField 
                icon={<User />} 
                label="Prénom" 
                name="firstName" 
                value={formData.firstName} 
                editable={isEditing} 
                onChange={handleInputChange}
              />
              <ProfileField 
                icon={<User />} 
                label="Nom" 
                name="lastName" 
                value={formData.lastName} 
                editable={isEditing} 
                onChange={handleInputChange}
              />
              <ProfileField
                icon={<Mail />}
                label="Email"
                name="email"
                value={formData.email}
                editable={isEditing}
                onChange={handleInputChange}
              />
              <ProfileField
                icon={<Lock />}
                label="Mot de passe"
                name="password"
                type="password"
                value={formData.password}
                editable={isEditing}
                onChange={handleInputChange}
                placeholder="Laisser vide pour ne pas changer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SectionTitle = ({ title }: { title: string }) => (
  <h3 className="text-lg font-semibold text-gray-700 mt-6 mb-2">{title}</h3>
);

interface ProfileFieldProps {
  icon: React.ReactNode;
  label: string;
  name: string;
  value: string;
  editable: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
}

const ProfileField: React.FC<ProfileFieldProps> = ({
  icon,
  label,
  name,
  value,
  editable,
  onChange,
  type = "text",
  placeholder = ""
}) => (
  <div className="w-full">
    <label className="text-sm text-gray-500 mb-1 block">{label}</label>
    <div className="flex items-center gap-3 w-full">
      <div className="text-blue-900 flex-shrink-0">{icon}</div>
      {editable ? (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm text-gray-800"
        />
      ) : (
        <div className="text-sm font-medium text-gray-800 truncate">
          {value || <span className="text-gray-400">Non spécifié</span>}
        </div>
      )}
    </div>
  </div>
);

interface UserUpdateRequest {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
}

export default ProfilePage;