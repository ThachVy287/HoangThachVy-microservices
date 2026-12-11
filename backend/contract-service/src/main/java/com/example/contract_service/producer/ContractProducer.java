
package com.example.contract_service.producer;

import com.example.contract_service.config.RabbitMQConfig;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

@Service
public class ContractProducer {

    private final RabbitTemplate rabbitTemplate;

    public ContractProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    // Gui String message - Lab 4
    public void sendMessage(String message) {

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE_NAME,
                RabbitMQConfig.ROUTING_KEY,
                message
        );

        System.out.println("Da gui message den RabbitMQ: " + message);
    }

    // Gui JSON message - Lab 4
    public void sendJsonMessage(Object data) {

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE_NAME,
                RabbitMQConfig.ROUTING_KEY,
                data
        );

        System.out.println("Da gui JSON message den RabbitMQ: " + data);
    }

    // Gui su kien nghiep vu den Notification Service - Lab 5
    public void sendEvent(String routingKey, Object data) {

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE_NAME,
                routingKey,
                data
        );

        System.out.println(
                "Da gui su kien den Notification Service: " + data
        );
    }
}
