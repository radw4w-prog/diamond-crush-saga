import {defineConfig} from '@playwright/test';
const database=process.env.API_TEST_DATABASE_URL;
if(!database||!/diamond_api_test(?:\.db)?(?:\?|$)/.test(database))throw new Error('Use a dedicated diamond_api_test database only');
export default defineConfig({testDir:'tests/shadow',workers:1,timeout:90000,expect:{timeout:25000},use:{baseURL:'http://127.0.0.1:5178',headless:true},webServer:[
 {command:'npm run start -w @diamond/api',url:'http://127.0.0.1:3003/api/health',reuseExistingServer:false,timeout:30000,env:{DATABASE_URL:database,JWT_SECRET:'shadow-test-only-secret-at-least-32-characters',PERSISTENT_REPLAY_ENABLED:'true',CORS_ORIGIN:'http://127.0.0.1:5178',PORT:'3003'}},
 {command:'npm run dev -w @diamond/web -- --host 0.0.0.0 --port 5178',url:'http://127.0.0.1:5178',reuseExistingServer:false,timeout:30000,env:{VITE_API_BASE_URL:'http://127.0.0.1:3003',VITE_REPLAY_SHADOW:'true'}}
]});
