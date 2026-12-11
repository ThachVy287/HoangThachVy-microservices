
package com.example.notification_service.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE_NAME = "contract.exchange";

    public static final String QUEUE_NAME = "notification.queue";

    public static final String CONTRACT_CREATED_KEY = "contract.created";

    public static final String CONTRACT_DELETED_KEY = "contract.deleted";

    @Bean
    public DirectExchange contractExchange() {
        return new DirectExchange(EXCHANGE_NAME);
    }

    @Bean
    public Queue notificationQueue() {
        return new Queue(QUEUE_NAME, true);
    }

    @Bean
    public Binding contractCreatedBinding(
            Queue notificationQueue,
            DirectExchange contractExchange) {

        return BindingBuilder
                .bind(notificationQueue)
                .to(contractExchange)
                .with(CONTRACT_CREATED_KEY);
    }

    @Bean
    public Binding contractDeletedBinding(
            Queue notificationQueue,
            DirectExchange contractExchange) {

        return BindingBuilder
                .bind(notificationQueue)
                .to(contractExchange)
                .with(CONTRACT_DELETED_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}
