# syntax=docker/dockerfile:1
#
# Compellio DCAP.Web (Registry API) built from the official open-source repository,
# with ONE documented fix applied. Everything else is upstream, unchanged.
#
# Bug: PUT /api/v1/TAR/{id} (new version) fails with HTTP 500
#      "Nethereum.JsonRpc.Client.RpcResponseException: invalid string length: eth_estimateGas".
# Cause: TAR ids are created as "urn:tar:eip155.<chain>:<ContractAddress>" where the
#        contract address from the transaction receipt already starts with "0x". On update,
#        RestApi/Models/V1/TAR.cs (line 86 at the pinned commit) does
#            contract.ContractAddress = "0x" + splitAddress.LastOrDefault();
#        which yields "0x0x…", an invalid address.
# Fix:   strip an existing 0x before prefixing it. Checksums, storage and the API are unchanged.
#
# Upstream: https://github.com/compellio/DCAP.Web (commit pinned below)

FROM mcr.microsoft.com/dotnet/sdk:8.0-alpine AS build
RUN apk add --no-cache git
ARG DCAP_REPO=https://github.com/compellio/DCAP.Web
ARG DCAP_COMMIT=bd265515804cd969479959b7bb3e0f170e332454
RUN git clone "$DCAP_REPO" /source && cd /source && git checkout "$DCAP_COMMIT"
WORKDIR /source
RUN sed -i 's|contract.ContractAddress = "0x" + splitAddress.LastOrDefault();|contract.ContractAddress = "0x" + splitAddress.LastOrDefault().Replace("0x", "").Replace("0X", "");|' RestApi/Models/V1/TAR.cs \
 && grep -q 'splitAddress.LastOrDefault().Replace("0x", "")' RestApi/Models/V1/TAR.cs \
 || (echo "Patch did not apply: upstream code changed. Check whether the bug is already fixed upstream." && exit 1)
RUN dotnet publish -c Release --self-contained false -o /app

FROM mcr.microsoft.com/dotnet/aspnet:8.0-alpine AS final
WORKDIR /app
COPY --from=build /app .
LABEL org.opencontainers.image.source="https://github.com/compellio/DCAP.Web" \
      org.opencontainers.image.description="DCAP.Web with fix for 0x-prefixed contract address on TAR update (ReLoop PoC)"
ENTRYPOINT ["dotnet", "Compellio.DCAP.Web.dll"]
