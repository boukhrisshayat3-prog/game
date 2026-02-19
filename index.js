import dotenv from "dotenv";
import express from 'express';
import { MongoClient, ServerApiVersion, ObjectId } from 'mongodb';
dotenv.config();

const app = express()
app.use(express.json())
const PORT =3008
const uri = process.env.MONGODB_URI;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true
    }
})
// Middleware para conectar a MongoDB y guardar la conexión en req para usarlo en los controladores
const conectDB = async(req, res, next)=>{
    try {
        await client.connect();
        req.db = client.db("Video_Game_Store"); // guardar db en req para usarlo en los controladores
        req.juegos=req.db.collection("juegos");// guardar la colección en req para usarlo en los controladores
        console.log("Midlewere: Connected to MongoDB");
        next();
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        res.status(500).json({ success: false, error: error.message });
    }
}
// Middleware para cerrar la conexión a MongoDB después de cada solicitud
const closeDB = async(req, res, next)=>{
   res.on('finish', async()=>{ //espara a que la respuesta se termine de enviar antes de cerrar la conexión
    try {
        await client.close();// cerrar la conexión a MongoDB después de cada solicitud
        console.log("Midlewere: Connection to MongoDB closed");
    } catch (error) {
        console.error("Error closing MongoDB connection:", error.message);
    }
   })
   next();//esta fuera del try catch porque queremos que se ejecute siempre, incluso si hay un error al cerrar la conexión
}
app.get('/video', conectDB,closeDB, async (req, res) => {
    try{
        const List = await req.juegos.find({}).toArray(); // find es para buscar y toArray para convertirlo en un array todos los documentos que encuentre los convierte en un array
        res.json({ success: true, data: List })
    } catch (error) {
        console.error("Error fetching video games:", error);
        res.status(500).json({ success: false, error: "Failed to fetch video games" });
    }
})
app.post('/video', conectDB,closeDB, async (req, res)=>{
    try{
        const result =await req.juegos.insertOne(req.body)
        res.json({success: true, message: "Video game added successfully", insertedId: result.insertedId})
    } catch (error) {
        console.error("Error adding video game:", error);
        res.status(500).json({ success: false, error: "Failed to add video game" });
    }
})

app.put('/productos/:id', conectDB, closeDB, async(req, res)=>{
    try{
    const result =await req.juegos.updateOne({_id: new ObjectId(req.params.id)}, {$set: req.body})
            if(result.matchedCount === 0){
                res.status(404).json({sucess: false, message: "Video game not found"})
            }else{
                res.json({sucess: true, message: "Video game updated successfully"})
            }
        }
         catch (error) {
            res.status(500).json({ sucess: false, message: error.message })// success es para indicar si la operación fue exitosa o no, y message es para enviar el mensaje de error al cliente
    
        }
     
    })
app.delete('/productos/:id', conectDB, closeDB, async(req, res)=>{
    try{
    const result =await req.juegos.deleteOne({_id: new ObjectId(req.params.id)})
            if(result.deletedCount === 0){
                res.status(404).json({sucess: false, message: "Video game not found"})
            }else{
                res.json({sucess: true, message: "Video game deleted successfully"})
            }
        }
         catch (error) {
            res.status(500).json({ sucess: false, message: error.message })// success es para indicar si la operación fue exitosa o no, y message es para enviar el mensaje de error al cliente
    
        }
     
    })
app.listen(PORT, () => {
  console.log(`🚀 Servidor CRUD corriendo en http://localhost:${PORT}`);
  console.log('📍 Endpoints disponibles:');
  console.log('   GET    /productos         - Obtener todos los productos');
  console.log('   POST   /productos         - Crear un nuevo producto');
  console.log('   PUT    /productos/:id     - Actualizar un producto');
  console.log('   DELETE /productos/:id     - Eliminar un producto');
});