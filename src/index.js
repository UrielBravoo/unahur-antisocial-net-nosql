const express = require('express')
const app= express()
//importacion de los modelos
const db = require('./db/models')

const port= 3000

app.use(express.json())


app.listen(port,async() =>{
    try {
        await db.sequelize.sync();
        console.log(`Servidor ejecutándose en http://localhost:${port}`)

    } catch (error) {
        console.error("No se pudo conectar con la base de datos:",error);
    }
});