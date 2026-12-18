# Intégration de Cloudinary pour l'upload d'images — R6 Empire

Une fois que vous aurez créé votre compte sur [Cloudinary](https://cloudinary.com), vous obtiendrez :
- Votre **Cloud Name** (Nom du cloud)
- Un **Upload Preset** (Préréglage d'upload non signé, configuré dans les paramètres *Settings > Upload > Upload presets*).

Voici comment intégrer l'upload d'images direct vers Cloudinary dans votre formulaire client (`client.html`) ou admin (`admin.html`) :

### 📋 Script d'Upload Cloudinary (JavaScript pur)

Vous pouvez utiliser l'API d'upload non signée de Cloudinary pour envoyer des fichiers directement depuis le navigateur de l'utilisateur vers votre stockage Cloudinary :

```javascript
async function uploadToCloudinary(file) {
  const CLOUD_NAME = "votre_cloud_name"; // Remplacez par votre Cloud Name
  const UPLOAD_PRESET = "votre_upload_preset"; // Remplacez par votre Upload Preset

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: "POST",
      body: formData
    });
    const data = await response.json();
    if (data.secure_url) {
      return data.secure_url; // URL publique de l'image sur le Cloud
    } else {
      throw new Error("Erreur lors de l'upload vers Cloudinary");
    }
  } catch (error) {
    console.error(error);
    alert("Échec de l'upload de l'image.");
    return null;
  }
}
```

### 💡 Utilisation dans le formulaire de commande (`client.html`) :
```javascript
const fileInput = document.getElementById("clientFile");
if (fileInput.files.length > 0) {
  const imageUrl = await uploadToCloudinary(fileInput.files[0]);
  // Enregistrez imageUrl dans l'objet commande stocké dans localStorage ou Supabase
}
```
