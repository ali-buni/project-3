require('dotenv').config();

const express = require('express');
const v1Routes = require('./routes/v1');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use('/api/v1', v1Routes);

app.get('/', (req, res) => {
	res.status(200).json({
		success: true,
		message: 'Server is running',
		version: '3.0.0',
	});
});

app.use(notFound);
app.use(errorHandler);

module.exports = { app, PORT };
