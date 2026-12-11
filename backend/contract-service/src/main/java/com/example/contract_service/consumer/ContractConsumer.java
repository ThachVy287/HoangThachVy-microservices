
package com.example.contract_service.consumer;

import com.example.contract_service.config.RabbitMQConfig;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.stereotype.Component;

@Component
public class ContractConsumer {

    private final MessageConverter messageConverter;

    public ContractConsumer(MessageConverter messageConverter) {
        this.messageConverter = messageConverter;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void receiveMessage(Message rawMessage) {

        Object message = messageConverter.fromMessage(rawMessage);

        System.out.println("=================================");
        System.out.println("CONSUMER NHAN DUOC MESSAGE:");

        if (message instanceof String) {
            System.out.println("Loai message: STRING");
            System.out.println("Noi dung: " + message);
        } else {
            System.out.println("Loai message: JSON OBJECT");
            System.out.println("Noi dung: " + message);
        }

        System.out.println("=================================");
    }
}
