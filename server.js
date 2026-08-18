const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// CONEXIÓN A LA BASE DE DATOS
mongoose.connect('mongodb://127.0.0.1:27017/practica20260818')
  .then(() => console.log('Conectado a MongoDB...'))
  .catch(err => console.error('Error al conectar a MongoDB:', err));

// DEFINICIÓN DE ESQUEMAS Y MODELOS

// Esquema para Datos Embebidos 
// (No tiene un modelo propio, se guarda dentro del Post)
const ComentarioSchema = new mongoose.Schema({
  usuario: String,
  texto: String,
  fecha: { type: Date, default: Date.now }
});

// Modelo Independiente 
// (Se usará para la Población / Referencia)
const AutorSchema = new mongoose.Schema({
  nombre: String,
  biografia: String
});
const Autor = mongoose.model('Autor', AutorSchema);

// Modelo Principal (Combina ambos enfoques)
const PostSchema = new mongoose.Schema({
  titulo: String,
  contenido: String,
  // Referencia (Se guarda solo el ID del Autor)
  autor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Autor' // Debe coincidir exactamente con el nombre del modelo referenciado
  },
  //  Embebido (Los comentarios viven directamente dentro del array de este documento)
  comentarios: [ComentarioSchema]
});
const Post = mongoose.model('Post', PostSchema);

// ENDPOINTS / RUTAS
app.post('/autores', async (req, res) => {
  try {
    const nuevoAutor = new Autor(req.body);
    await nuevoAutor.save();
    res.status(201).json(nuevoAutor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/posts', async (req, res) => {
  try {
    const nuevoPost = new Post({
      titulo: req.body.titulo,
      contenido: req.body.contenido,
      autor: req.body.autor, 
      comentarios: req.body.comentarios 
    });

    await nuevoPost.save();
    res.status(201).json(nuevoPost);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/posts', async (req, res) => {
  try {
    const posts = await Post.find().populate('autor');
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// INICIO DEL SERVIDOR
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});