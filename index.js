require('dotenv').config();

const app = require('./app');
const connectDB = require('./DB/connection');

const PORT = process.env.PORT || 3000;

connectDB();

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});