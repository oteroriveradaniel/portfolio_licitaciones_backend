import express, { type Express, type Request, type Response } from 'express';
import { MongoClient, ServerApiVersion, type Db, type Collection, ObjectId } from 'mongodb';
import dotenv from 'dotenv';
import { Contrato } from './Contrato.ts';

const app: Express = express();
const PORT = 3000;

dotenv.config();

function getClient() {
   const uri: string = process.env.MONGODB_URI ?? "";

   const client = new MongoClient(uri, {
      serverApi: {
         version: ServerApiVersion.v1,
         strict: false,
         deprecationErrors: true,
      },
   });

   return client;
}

app.get("/categories", async (req: Request, res: Response) => {
   const client = getClient();
   const database: Db = client.db("licitaciones");
   const collection: Collection = database.collection('contratos');

   const resultado = await collection.distinct("procurementMethodDetails");

   res.send(resultado);
});

app.get("/api/licitacion/:id", async (req: Request, res: Response) => {
   const client = getClient();
   const database: Db = client.db("licitaciones");
   const collection: Collection = database.collection('contratos');

   const id = req.params["id"].toString();

   const resultado = await collection.findOne({_id: new ObjectId(id)});

   let adj = null;
   let listaAdj = null;
   let listaContratosAdj = null;

   if (resultado) {
      adj = await database.collection('adjudicatarios').findOne({identifier: resultado["identifier"]})
      if (adj) {
         listaAdj = await database.collection('adjudicatarios').find({isSupplierFor: adj["isSupplierFor"], identifier: {$ne: resultado["identifier"]}}).toArray();
         listaContratosAdj = await collection.find({identifier: {$in: listaAdj.map(item => item["identifier"])}}).sort({valueAmount: -1}).limit(10).toArray();
      }
   }

   const data = [resultado, adj, listaContratosAdj];

   console.log(data);

   res.send(data);
});

app.get('/api/cuenta-licitaciones', async (req: Request, res: Response) => {
   const client = getClient();

   const { minAmount, maxAmount, minDate, maxDate, category, search } = req.query;

   const filtros = {
   //  results: results || 'perfil', 
    category: category?.toString() || '',
    search: search || '',
    minAmount: minAmount ? Number(minAmount) : 0,
    maxAmount: maxAmount ? Number(maxAmount) : null,
    minDate: minDate ? new Date(minDate.toString()) : null,
    maxDate: maxDate ? new Date(maxDate.toString()) : null
  };

   const query: Record<string, any>  = {
      valueAmount: {}, 
      tenderSubmissionDeadline: {}, 
   };

   // TODO: Añadir filtro licitaciones / adjudicaciones.

   if (filtros.minAmount) {
      query["valueAmount"]["$gte"] = filtros.minAmount;
   }
   if (filtros.maxAmount) {
      query["valueAmount"]["$lte"] = filtros.maxAmount;
   }
   if (filtros.minDate) {
      query["tenderSubmissionDeadline"]["$gte"] = filtros.minDate;
   }
   if (filtros.maxDate) {
      query["tenderSubmissionDeadline"]["$lte"] = filtros.maxDate;
   }
   if (filtros.category && filtros.search) {
      query[filtros.category] = { $regex: filtros.search, $options: "i" };
   }

   if (Object.keys(query["valueAmount"]).length === 0) {
      delete query["valueAmount"];
   }
   if (Object.keys(query["tenderSubmissionDeadline"]).length === 0) {
      delete query["tenderSubmissionDeadline"];
   }

   const database: Db = client.db("licitaciones");
   const collection: Collection = database.collection('contratos');

   const pipeline = [
   {
      $match: query, 
   },
   {
      $group: {
         _id: null, 
         cuenta: { $sum: 1 },
         total: {$sum: "$valueAmount", }, 
         mediana: {
            $median: {
              input: '$valueAmount', 
              method: 'approximate', 
            }
          }
      }
   }
   ];

   const resultado = await collection.aggregate(pipeline).toArray();
   
   const metricas = resultado.length > 0 
      ? resultado[0] 
      : { cuenta: 0, mediana: 0, total: 0 };

   console.log(metricas);

   res.send(metricas);
});

app.get('/api/', async (req: Request, res: Response) => {
   const uri: string = process.env.MONGODB_URI ?? "";
   // const contratos: Contrato[] = [];

   const client = new MongoClient(uri, {
      serverApi: {
         version: ServerApiVersion.v1,
         strict: true,
         deprecationErrors: true,
      },
   });

   const { minAmount, maxAmount, minDate, maxDate, category, search } = req.query;

   const filtros = {
   //  results: results || 'perfil', 
    category: category?.toString() || '',
    search: search || '',
    minAmount: minAmount ? Number(minAmount) : 0,
    maxAmount: maxAmount ? Number(maxAmount) : null,
    minDate: minDate ? new Date(minDate.toString()) : null,
    maxDate: maxDate ? new Date(maxDate.toString()) : null
  };

   const query: Record<string, any>  = {
      valueAmount: {}, 
      tenderSubmissionDeadline: {}, 
   };

   // TODO: Añadir filtro licitaciones / adjudicaciones.

   if (filtros.minAmount) {
      query["valueAmount"]["$gte"] = filtros.minAmount;
   }
   if (filtros.maxAmount) {
      query["valueAmount"]["$lte"] = filtros.maxAmount;
   }
   if (filtros.minDate) {
      query["tenderSubmissionDeadline"]["$gte"] = filtros.minDate;
   }
   if (filtros.maxDate) {
      query["tenderSubmissionDeadline"]["$lte"] = filtros.maxDate;
   }
   if (filtros.category && filtros.search) {
      query[filtros.category] = { $regex: filtros.search, $options: "i" };
   }
   
   if (Object.keys(query["valueAmount"]).length === 0) {
      delete query["valueAmount"];
   }
   if (Object.keys(query["tenderSubmissionDeadline"]).length === 0) {
      delete query["tenderSubmissionDeadline"];
   }

   console.log(query);

   // TODO: Add pagination.

   const database: Db = client.db("licitaciones");
   const collection: Collection = database.collection('contratos');

   const contratos = await collection.find(query).sort({ valueAmount: -1 }).skip(0).limit(50).toArray();

   // TODO : Do I need this?

   // for await (const item of collection.find(query).sort({ valueAmount: -1 }).skip(0).limit(50)) {
   //    console.log(item);
   //    const contrato: Contrato = new Contrato(
   //       item["_id"].toString(), 
   //       item["identifier"], 
   //       item["title"], 
   //       item["description"], 
   //       item["valueAmount"], 
   //       item["tenderStatus"], 
   //       item["mainProcCategory"], 
   //       item["additionalProcCategory"], 
   //       item["procurementMethod"], 
   //       item["procurementMethodDetails"], 
   //       item["periodDurationInDays"], 
   //       item["tenderSubmissionDeadline"], 
   //    );
   //    contratos.push(contrato);
   // }

   res.send(contratos);
});

app.listen(PORT, () => {
   console.log(`Example app listening on port ${PORT}`);
});