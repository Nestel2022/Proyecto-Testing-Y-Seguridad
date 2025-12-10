set -e

CONTAINER_NAME="portfolio_mongodb"

# Ensure container is running
if ! docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
	echo "Error: Container '${CONTAINER_NAME}' is not running. Start it with 'make mongo-start'." >&2
	exit 1
fi

# Copy data files into the container
docker cp mockUsername.json ${CONTAINER_NAME}:/tmp/mockUsername.json
docker cp mockProfile.json ${CONTAINER_NAME}:/tmp/mockProfile.json
docker cp mockProjects.json ${CONTAINER_NAME}:/tmp/mockProjects.json

# Import using mongoimport inside the container (force shell to avoid path translation on Windows)
docker exec ${CONTAINER_NAME} sh -lc 'mongoimport --jsonArray --db portfolio_db --collection users --file /tmp/mockUsername.json'
docker exec ${CONTAINER_NAME} sh -lc 'mongoimport --jsonArray --db portfolio_db --collection profile --file /tmp/mockProfile.json'
docker exec ${CONTAINER_NAME} sh -lc 'mongoimport --jsonArray --db portfolio_db --collection projects --file /tmp/mockProjects.json'