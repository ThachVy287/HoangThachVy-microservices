
package com.example.contract_service.config;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    // Builder mac dinh: dung cho Eureka Client va cac ket noi truc tiep
    @Bean
    @Primary
    public RestClient.Builder restClientBuilder() {
        return RestClient.builder();
    }

    // Builder rieng co LoadBalancer: chi dung cho Room Service
    @Bean
    @LoadBalanced
    public RestClient.Builder loadBalancedRestClientBuilder() {
        return RestClient.builder();
    }

    // Room Service: tim instance thong qua Eureka
    @Bean
    @Qualifier("roomRestClient")
    public RestClient roomRestClient(
            @Qualifier("loadBalancedRestClientBuilder")
            RestClient.Builder builder,
            @Value("${services.room.url}") String roomUrl) {

        return builder
                .baseUrl(roomUrl)
                .build();
    }

    // Tenant Service: ket noi truc tiep, giu nguyen
    @Bean
    @Qualifier("tenantRestClient")
    public RestClient tenantRestClient(
            @Value("${services.tenant.url}") String tenantUrl) {

        return RestClient.builder()
                .baseUrl(tenantUrl)
                .build();
    }
}
