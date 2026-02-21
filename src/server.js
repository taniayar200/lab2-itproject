import express from 'express';
const app = express();

app.get('/', (req, res) => {
    res.send(`
        <html>
            <body>
                <h1>Коворкінг: Бронювання</h1>
                <input id="deskInput" placeholder="Номер місця (напр. Desk-1)" />
                <button id="bookBtn" onclick="document.getElementById('status').innerText = 'Pending...'">Забронювати</button>
                <div id="status"></div>
            </body>
        </html>
    `);
});

const server = app.listen(3000, () => console.log('Test Server running on http://localhost:3000'));
export default server;і