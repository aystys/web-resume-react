openssl genrsa -out ca.key 4096
openssl req -new -subj "/C=CN/ST=BeiJing/L=BeiJing/O=ys/CN=YS" -sha256 -out ca.csr -key ca.key -config ca.conf
openssl x509 -req -days 3650 -in ca.csr -signkey ca.key -out ca.crt
::查看证书内容
::openssl x509 -in ca.crt -text -noout


openssl genrsa -out server.key 4096
openssl req -new -subj "/C=CN/ST=BeiJing/L=BeiJing/O=ys/CN=YS" -sha256 -out server.csr -key server.key -config server.conf
openssl x509 -req         -CA ca.crt -CAkey ca.key -CAcreateserial -days 3650 -in server.csr -out server.pem -extensions req_ext -extfile server.conf
::openssl x509 -req -sha256 -CA ca.crt -CAkey ca.key -CAcreateserial -days 3650 -in server.csr -out server.crt -extensions req_ext -extfile server.conf


openssl genrsa -out client.key 2048
openssl req -new -subj "/C=CN/ST=BeiJing/L=BeiJing/O=ys/CN=YS" -key client.key -out client.csr
openssl x509 -req -sha256 -CA ca.crt -CAkey ca.key -CAcreateserial -days 3650  -in client.csr -out client.crt