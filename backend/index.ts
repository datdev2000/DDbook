import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import path from 'path';
import expressLayouts from 'express-ejs-layouts';

import rootRouter from './src/routes/index';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cookieParser());

// 1. Cấu hình View Engine EJS linh hoạt (Quét cả thư mục src khi dev và dist khi build)
app.set('views', path.join(process.cwd(), 'views'));
app.set('view engine', 'ejs');

app.use(expressLayouts);
app.set('layout', 'partials/layout');
// Thêm dòng này để giải mã dữ liệu từ Form HTML (x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true })); 

// (Nếu có dùng cả gửi dữ liệu bằng Fetch API JSON thì thêm dòng này)
app.use(express.json());

// Middlewares cơ bản
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    res.locals.path = req.path; // Gán path vào res.locals
    next();
});

// Định tuyến hệ thống API
app.use(rootRouter);

// Kết nối DB và Up Server

const db_username = process.env.MONGODB_USERNAME;
const db_password = process.env.MONGODB_PASSWORD;

// mongodb+srv://<db_username>:<db_password>@cluster0.elyvqa5.mongodb.net/?appName=Cluster0
mongoose.connect(`mongodb+srv://${db_username}:${db_password}@cluster0.elyvqa5.mongodb.net/?appName=Cluster0`)
  .then(() => {
    console.log('✅ Đã kết nối cơ sở dữ liệu thành công!');
    app.listen(PORT, () => {
      console.log(`🚀 Server Admin Backend đang chạy tại: http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Lỗi kết nối cơ sở dữ liệu:', err.message);
  });