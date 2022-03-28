
set SERVER_IP=54.245.221.197
set RSA_PATH=%USERPROFILE%\OneDrive\Documents\.ssh\id_rsa
set PROJECT_PATH=%USERPROFILE%\OneDrive\Documents\ggpool_frontend

echo Building and pushing to prod server.

cd %PROJECT_PATH%

call npm run build -- --prod

tar -czvf dist.gz dist

@echo off
setlocal
:PROMPT
SET /P AREYOUSURE=Continue push to prod (y/[n])?
IF /I "%AREYOUSURE%" NEQ "y" GOTO END

scp -r -i %RSA_PATH% %PROJECT_PATH%\dist.gz ubuntu@%SERVER_IP%:/home/ubuntu

ssh -i %RSA_PATH% ubuntu@%SERVER_IP% "sudo systemctl stop nginx"

ssh -i %RSA_PATH% ubuntu@%SERVER_IP% "rm -fR /var/www/ggpool.org/dist"

ssh -i %RSA_PATH% ubuntu@%SERVER_IP% "tar -xzvf ~/dist.gz -C /var/www/ggpool.org/"

ssh -i %RSA_PATH% ubuntu@%SERVER_IP% "sudo systemctl restart nginx"

echo Complete.
pause

:END
