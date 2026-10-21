

const{ createClient } =require('redis');
require('dotenv').config();
const User = require('../models/user');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'redis-12420.crce281.ap-south-1-3.ec2.cloud.redislabs.com',
        port: 12420
    }

});
module.exports = redisClient;