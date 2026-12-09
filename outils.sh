T=$HOME/fabric-samples/test-network
export PATH=$T/../bin:$PATH
export FABRIC_CFG_PATH=$T/../config/
export CORE_PEER_TLS_ENABLED=true
P1=$T/organizations/peerOrganizations/org1.example.com
P2=$T/organizations/peerOrganizations/org2.example.com

choisir() {
  export CORE_PEER_LOCALMSPID=Org$1MSP
  export CORE_PEER_TLS_ROOTCERT_FILE=$2/peers/peer0.org$1.example.com/tls/ca.crt
  export CORE_PEER_MSPCONFIGPATH=$2/users/Admin@org$1.example.com/msp
  export CORE_PEER_ADDRESS=localhost:$3
  echo "--> Vous etes Org$1"
}
org1() { choisir 1 $P1 7051; }
org2() { choisir 2 $P2 9051; }

ecrire() {
  peer chaincode invoke -o localhost:7050 --ordererTLSHostnameOverride orderer.example.com --tls \
    --cafile $T/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem \
    -C mychannel -n billets --waitForEvent \
    --peerAddresses localhost:7051 --tlsRootCertFiles $P1/peers/peer0.org1.example.com/tls/ca.crt \
    --peerAddresses localhost:9051 --tlsRootCertFiles $P2/peers/peer0.org2.example.com/tls/ca.crt \
    -c "$(jq -nc '{Args: $ARGS.positional}' --args "$@")"
}
lire() { peer chaincode query -C mychannel -n billets -c "$(jq -nc '{Args: ["consulter", $id]}' --arg id "$1")"; }
