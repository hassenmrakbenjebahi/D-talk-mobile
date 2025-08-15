import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { PaymentIssueCard, RejectedDesignCard } from '../../components';

const PolicyCenterScreen = ({ navigation, userType = 'designer' }) => {
  const [activeTab, setActiveTab] = useState('paymentIssues');

  // Configuration based on user type
  const config = {
    designer: {
      title: 'Policy Center',
      paymentIssuesTitle: 'Payment issue',
      rejectedDesignsTitle: 'Rejected designs',
      learnMoreText: 'This section displays designs that were rejected by the D-TALK admin team due to policy violations.',
    },
    fashionDesigner: {
      title: 'Policy Center',
      paymentIssuesTitle: 'Payment issue',
      rejectedDesignsTitle: 'Rejected designs',
      learnMoreText: 'This section displays fashion designs that were rejected by the D-TALK admin team due to policy violations.',
    }
  };

  const currentConfig = config[userType];

  // Mock data for payment issues - updated to match Figma design
  const paymentIssues = [
    {
      id: '58496184495151611',
      paymentMethod: 'Direct Bank transfer',
      issueDescription: 'Bank Transfer Payment pending Awaiting confirmation',
      amount: '500.00',
      date: '30/10/2024',
      status: 'In review',
      statusColor: '#E0E0E0',
    },
    {
      id: '0129MSHARSANI',
      paymentMethod: 'credit card',
      issueDescription: 'Payment failed Technical error',
      amount: '590.00',
      date: '12/10/2024',
      status: 'Declined',
      statusColor: '#FFCDD2',
    },
    {
      id: '961344951561',
      paymentMethod: 'credit card',
      issueDescription: 'Payment declined Insufficient funds',
      amount: '550.00',
      date: '12/10/2024',
      status: 'Resolved',
      statusColor: '#C8E6C9',
    },
  ];

  // Mock data for rejected designs - updated to match Figma design
  const rejectedDesigns = [
    {
      id: '1',
      title: 'Design Title',
      image: require('../../../assets/images/designs/bold.png'),
      issue: 'Unprintable Fabric: Design showcases discriminatory or hate-related content.',
    },
    {
      id: '2',
      title: 'Design Title',
      image: require('../../../assets/images/designs/elegant.png'),
      issue: 'Image Issue: Poor quality images, incorrect image dimensions, or incorrect angle.',
    },
    {
      id: '3',
      title: 'Design Title',
      image: require('../../../assets/images/designs/minimalist.png'),
      issue: 'Image Issue: Poor quality images, incorrect image dimensions, or incorrect angle.',
    },
  ];

  const handleBack = () => {
    navigation.goBack();
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleViewDetails = (issueId) => {
    Alert.alert(
      'View Details',
      `Viewing details for issue: ${issueId}`,
      [{ text: 'OK' }]
    );
  };

  const handleLearnMore = () => {
    Alert.alert(
      'Learn More',
      'Learn more about our policy guidelines and why designs might be rejected.',
      [{ text: 'OK' }]
    );
  };

  const handleDeleteDesign = (designId) => {
    Alert.alert(
      'Delete Design',
      'Are you sure you want to delete this rejected design?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => console.log('Delete design:', designId) }
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backButton} onPress={handleBack}>
        <MaterialIcons name="arrow-back" size={24} color={COLORS.TEXT_PRIMARY} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{currentConfig.title}</Text>
      <View style={styles.placeholder} />
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'paymentIssues' && styles.activeTab]}
        onPress={() => handleTabChange('paymentIssues')}
      >
        <Text style={[styles.tabText, activeTab === 'paymentIssues' && styles.activeTabText]}>
          Payment Issues
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'rejectedDesigns' && styles.activeTab]}
        onPress={() => handleTabChange('rejectedDesigns')}
      >
        <Text style={[styles.tabText, activeTab === 'rejectedDesigns' && styles.activeTabText]}>
          Rejected Designs
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderPaymentIssues = () => (
    <View style={styles.content}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{currentConfig.paymentIssuesTitle}</Text>
        
      </View>

      {paymentIssues.map((issue) => (
        <PaymentIssueCard
          key={issue.id}
          issue={issue}
          onViewDetails={handleViewDetails}
        />
      ))}
    </View>
  );

  const renderRejectedDesigns = () => (
    <View style={styles.content}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{currentConfig.rejectedDesignsTitle}</Text>
      
      </View>

      <View style={styles.learnMoreSection}>
        <Text style={styles.learnMoreText}>
          {currentConfig.learnMoreText}{' '}
          <Text style={styles.learnMoreLink} onPress={handleLearnMore}>
            Learn more
          </Text>
        </Text>
      </View>

      {rejectedDesigns.map((design) => (
        <RejectedDesignCard
          key={design.id}
          design={design}
          onDelete={handleDeleteDesign}
        />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        {renderHeader()}

        {/* Tabs */}
        {renderTabs()}

        {/* Content */}
        {activeTab === 'paymentIssues' ? renderPaymentIssues() : renderRejectedDesigns()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_PRIMARY,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    flex: 1,
  },
  placeholder: {
    width: 40,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.WHITE,
    marginHorizontal: 20,
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: COLORS.BLACK,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.TEXT_SECONDARY,
  },
  activeTabText: {
    color: COLORS.WHITE,
  },
  content: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  noIssueText: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
    fontStyle: 'italic',
  },
  learnMoreSection: {
    marginBottom: 20,
  },
  learnMoreText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    lineHeight: 20,
  },
  learnMoreLink: {
    color: COLORS.PRIMARY,
    textDecorationLine: 'underline',
  },
});

export default PolicyCenterScreen;
