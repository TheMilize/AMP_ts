FROM nginx:alpine

COPY public/ /usr/share/nginx/html/

# Настраиваем nginx для работы на порту 8080
RUN sed -i 's/listen.*80;/listen 8080;/' /etc/nginx/conf.d/default.conf

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
