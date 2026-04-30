FROM node:current-alpine3.16

ENV USER_ID=65535
ENV GROUP_ID=65535
ENV RUN_USER=app
ENV RUN_GROUP=app

# RUN mkdir -p /usr/src/app

# Add group and user 
RUN addgroup -g $GROUP_ID $RUN_GROUP && \
    adduser --shell /bin/sh --disabled-password \
    --uid $USER_ID --ingroup $RUN_GROUP $RUN_USER
USER $RUN_USER
# Run every command as $user
# RUN chown -R $RUN_USER:$RUN_USER /home/app
# RUN chmod -R 770 /usr/src/
# USER $RUN_USER
WORKDIR /home/app
COPY . .
# RUN npm install --force
# EXPOSE #PORT#

CMD [ "npm", "start" ]
