import dotenv from "dotenv";
import { MongoClient, ServerApiVersion, ObjectId } from "mongodb"; // el teleono para hablar con la base de datos omnogot 
import express from "express";// fuente de communication 

dotenv.config();//para traducir el archivo .env a variables de entorno

const app = express(); // fuente de communication
const PORT = 3009;
const uri = process.env.MONGODB_URI;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true
    }
})
app.get('/video', async (req, res) => {
    try {
        await client.connect();
        const database = client.db("Video_Game_Store")
        const video = database.collection("juegos")
        const list = await video.find({}).toArray(); // find es para buscar y toArray para convertirlo en un array todos los documentos que encuentre los convierte en un array
        res.json({ sucess: true, data: list })
    } catch (error) {
        res.status(500).json({ sucess: false, message: error.message })// success es para indicar si la operación fue exitosa o no, y message es para enviar el mensaje de error al cliente

    }
    finally {
        await client.close();
    }
})
app.post('/video',  express.json(), async (req, res)=>{
    try{
        await client.connect();
        const database = client.db("Video_Game_Store")
        const video=database.collection("juegos")
        const result =await video.insertOne(req.body)
        res.json({sucess: true, data: result})
    }
     catch (error) {
        res.status(500).json({ sucess: false, message: error.message })// success es para indicar si la operación fue exitosa o no, y message es para enviar el mensaje de error al cliente

    }
    finally {
        await client.close();
    }
})
app.put('/video/:id', express.json(), async (req, res)=>{
    try{
        await client.connect();
        const database = client.db("Video_Game_Store")
        const video=database.collection("juegos")
        const result =await video.updateOne({_id: new ObjectId(req.params.id)}, {$set: req.body})
        if(result.matchedCount === 0){
            res.status(404).json({sucess: false, message: "Video game not found"})
        }else{
            res.json({sucess: true, message: "Video game updated successfully"})
        }
    }
     catch (error) {
        res.status(500).json({ sucess: false, message: error.message })// success es para indicar si la operación fue exitosa o no, y message es para enviar el mensaje de error al cliente

    }
    finally {
        await client.close();
    }

})
app.delete('/video/:id', async (req, res)=>{
    try{
        await client.connect();
        const database = client.db("Video_Game_Store")
        const video=database.collection("juegos")
        const result =await video.deleteOne({_id: new ObjectId(req.params.id)})
        if(result.deletedCount === 0){
            res.status(404).json({sucess: false, message: "Video game not found"})
        }else{
            res.json({sucess: true, message: "Video game deleted successfully"})
        }
    }
     catch (error) {
        res.status(500).json({ sucess: false, message: error.message })// success es para indicar si la operación fue exitosa o no, y message es para enviar el mensaje de error al cliente

    }
    finally {
        await client.close();
    }

})
app.listen(PORT, () => {
    console.log(`your port is http://localhost:${PORT}`);
})