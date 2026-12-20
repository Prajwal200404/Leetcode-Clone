

const{ createClient } =require('redis');
require('dotenv').config();
const User = require('../models/user');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'redis-17355.c301.ap-south-1-1.ec2.cloud.redislabs.com',
        port: 17355
    }

});
module.exports = redisClient;